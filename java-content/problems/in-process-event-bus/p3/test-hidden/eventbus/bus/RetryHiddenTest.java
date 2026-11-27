package eventbus.bus;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;

import eventbus.events.OrderPlaced;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

/** Every bus here delivers on the publisher's thread, so each delivery and its retries finish inside publish. */
@Timeout(10)
@DisplayName("EventBus retries and dead letters, part 3, hidden cases")
class RetryHiddenTest {
    @Test
    @DisplayName("rejects a missing retry policy, and an attempt limit below one")
    void validation() {
        assertThrows(NullPointerException.class, () -> new EventBus(Runnable::run, null));
        assertThrows(IllegalArgumentException.class, () -> RetryPolicy.upTo(0));
    }

    @Test
    @DisplayName("a failure in one subscriber is retried for that subscriber alone")
    void retriesOnlyTheFailingSubscriber() {
        EventBus bus = new EventBus(Runnable::run, RetryPolicy.upTo(3));
        AtomicInteger healthy = new AtomicInteger();
        bus.subscribe("broken", OrderPlaced.class, placed -> {
            throw new IllegalStateException("down");
        });
        bus.subscribe("healthy", OrderPlaced.class, placed -> healthy.incrementAndGet());

        bus.publish(new OrderPlaced("A-17", 1250));

        assertEquals(1, healthy.get());
        assertEquals("broken", bus.deadLetters().get(0).subscriber());
    }

    @Test
    @DisplayName("the retry policy is told how many attempts failed, and why")
    void policySeesAttempts() {
        List<Integer> asked = new ArrayList<>();
        AtomicReference<RuntimeException> seen = new AtomicReference<>();
        IllegalStateException down = new IllegalStateException("down");
        EventBus bus = new EventBus(Runnable::run, (failedAttempts, failure) -> {
            asked.add(failedAttempts);
            seen.set(failure);
            return failedAttempts < 2;
        });
        bus.subscribe("mailer", OrderPlaced.class, placed -> {
            throw down;
        });

        bus.publish(new OrderPlaced("A-17", 1250));

        assertEquals(List.of(1, 2), asked);
        assertSame(down, seen.get());
        assertEquals(2, bus.deadLetters().get(0).attempts());
    }

    @Test
    @DisplayName("deadLetters returns a snapshot that later failures do not change")
    void snapshot() {
        EventBus bus = new EventBus(Runnable::run, RetryPolicy.never());
        bus.subscribe("mailer", OrderPlaced.class, placed -> {
            throw new IllegalStateException("down");
        });
        bus.publish(new OrderPlaced("A-1", 1));

        List<DeadLetter> before = bus.deadLetters();
        bus.publish(new OrderPlaced("A-2", 2));

        assertEquals(1, before.size());
        assertEquals(2, bus.deadLetters().size());
        assertThrows(UnsupportedOperationException.class, () -> before.clear());
    }

    @Test
    @DisplayName("a delivery whose subscriber cancels while failing is not retried and leaves no dead letter")
    void cancelStopsRetries() {
        EventBus bus = new EventBus(Runnable::run, RetryPolicy.upTo(5));
        AtomicReference<Subscription> mailer = new AtomicReference<>();
        AtomicInteger attempts = new AtomicInteger();
        mailer.set(bus.subscribe("mailer", OrderPlaced.class, placed -> {
            attempts.incrementAndGet();
            mailer.get().cancel();
            throw new IllegalStateException("down");
        }));

        bus.publish(new OrderPlaced("A-17", 1250));

        assertEquals(1, attempts.get());
        assertEquals(List.of(), bus.deadLetters());
    }
}
