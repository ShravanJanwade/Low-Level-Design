package eventbus.bus;

import static org.junit.jupiter.api.Assertions.assertEquals;

import eventbus.events.OrderEvent;
import eventbus.events.OrderPlaced;
import eventbus.events.PaymentFailed;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

@Timeout(10)
@DisplayName("EventBus on a direct executor, from part 1")
class EventBusTest {
    private static final OrderPlaced PLACED = new OrderPlaced("A-17", 1250);
    private static final PaymentFailed DECLINED = new PaymentFailed("A-17", "card declined");

    private final EventBus bus = new EventBus(Runnable::run, RetryPolicy.never());
    private final List<String> heard = new ArrayList<>();

    @Test
    @DisplayName("a subscriber receives the events of the type it subscribed to")
    void receivesItsType() {
        bus.subscribe("inventory", OrderPlaced.class, placed -> heard.add("inventory " + placed.orderId()));

        bus.publish(PLACED);

        assertEquals(List.of("inventory A-17"), heard);
    }

    @Test
    @DisplayName("a subscriber never receives events of another type")
    void ignoresOtherTypes() {
        bus.subscribe("inventory", OrderPlaced.class, placed -> heard.add("inventory " + placed.orderId()));

        bus.publish(DECLINED);

        assertEquals(List.of(), heard);
    }

    @Test
    @DisplayName("a subscriber to a supertype receives every subtype")
    void supertypeGetsSubtypes() {
        bus.subscribe("mailer", OrderEvent.class, event -> heard.add("mailer " + event.getClass().getSimpleName()));

        bus.publish(PLACED);
        bus.publish(DECLINED);

        assertEquals(List.of("mailer OrderPlaced", "mailer PaymentFailed"), heard);
    }

    @Test
    @DisplayName("subscribers receive an event in the order they subscribed")
    void subscriptionOrder() {
        bus.subscribe("first", OrderPlaced.class, placed -> heard.add("first"));
        bus.subscribe("second", OrderEvent.class, event -> heard.add("second"));
        bus.subscribe("third", Object.class, event -> heard.add("third"));

        bus.publish(PLACED);

        assertEquals(List.of("first", "second", "third"), heard);
    }

    @Test
    @DisplayName("a cancelled subscription receives nothing more")
    void cancelStopsDeliveries() {
        Subscription inventory = bus.subscribe("inventory", OrderPlaced.class, placed -> heard.add(placed.orderId()));
        bus.publish(PLACED);

        inventory.cancel();
        bus.publish(new OrderPlaced("A-18", 990));

        assertEquals(List.of("A-17"), heard);
    }

    @Test
    @DisplayName("a handler that throws does not stop the subscribers after it")
    void failingHandlerIsolated() {
        bus.subscribe("broken", OrderPlaced.class, placed -> {
            throw new IllegalStateException("the warehouse is offline");
        });
        bus.subscribe("mailer", OrderPlaced.class, placed -> heard.add("mailer " + placed.orderId()));

        bus.publish(PLACED);

        assertEquals(List.of("mailer A-17"), heard);
    }

    @Test
    @DisplayName("publishing an event nobody subscribed to is harmless")
    void nobodyListening() {
        bus.subscribe("inventory", OrderPlaced.class, placed -> heard.add("inventory"));

        bus.publish("a note");

        assertEquals(List.of(), heard);
    }
}
