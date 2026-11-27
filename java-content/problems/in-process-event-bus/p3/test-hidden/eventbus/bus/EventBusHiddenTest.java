package eventbus.bus;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import eventbus.events.OrderEvent;
import eventbus.events.OrderPlaced;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.Consumer;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

@Timeout(10)
@DisplayName("EventBus on a direct executor, from part 1, hidden cases")
class EventBusHiddenTest {
    private static final OrderPlaced PLACED = new OrderPlaced("A-17", 1250);

    private final EventBus bus = new EventBus(Runnable::run, RetryPolicy.never());
    private final List<String> heard = new ArrayList<>();

    @Test
    @DisplayName("rejects a null name, type, handler or event")
    void rejectsNulls() {
        Consumer<Object> handler = event -> { };

        assertThrows(NullPointerException.class, () -> bus.subscribe(null, Object.class, handler));
        assertThrows(NullPointerException.class, () -> bus.subscribe("audit", null, handler));
        assertThrows(NullPointerException.class, () -> bus.subscribe("audit", Object.class, null));
        assertThrows(NullPointerException.class, () -> bus.publish(null));
    }

    @Test
    @DisplayName("cancelling a subscription twice does no harm")
    void cancelTwice() {
        Subscription audit = bus.subscribe("audit", Object.class, event -> heard.add("audit"));

        audit.cancel();
        audit.cancel();
        bus.publish(PLACED);

        assertEquals(List.of(), heard);
    }

    @Test
    @DisplayName("two subscriptions with one handler each receive the event once")
    void sameHandlerTwice() {
        Consumer<OrderEvent> handler = event -> heard.add(event.orderId());
        bus.subscribe("by type", OrderPlaced.class, handler);
        bus.subscribe("by supertype", OrderEvent.class, handler);

        bus.publish(PLACED);

        assertEquals(List.of("A-17", "A-17"), heard);
    }

    @Test
    @DisplayName("a subscriber added during a publish receives only later events")
    void subscribeDuringPublish() {
        bus.subscribe("recruiter", OrderPlaced.class, placed -> {
            if (heard.isEmpty()) {
                heard.add("recruiter");
                bus.subscribe("late", OrderPlaced.class, later -> heard.add("late " + later.orderId()));
            }
        });

        bus.publish(PLACED);
        bus.publish(new OrderPlaced("A-18", 990));

        assertEquals(List.of("recruiter", "late A-18"), heard);
    }

    @Test
    @DisplayName("a subscription cancelled by an earlier handler during a publish does not receive that event")
    void cancelDuringPublish() {
        AtomicReference<Subscription> second = new AtomicReference<>();
        bus.subscribe("first", OrderPlaced.class, placed -> second.get().cancel());
        second.set(bus.subscribe("second", OrderPlaced.class, placed -> heard.add("second")));

        bus.publish(PLACED);

        assertEquals(List.of(), heard);
    }
}
