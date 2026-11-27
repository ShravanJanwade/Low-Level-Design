package inmemorypubsub.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemorypubsub.ManualClock;
import inmemorypubsub.repository.InMemoryOffsetStore;
import inmemorypubsub.strategy.RoundRobinAssignor;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Broker, part 3, hidden replay cases")
class ReplayHiddenTest {
    private final Broker broker = new Broker(
            new ManualClock(Instant.parse("2026-03-02T09:00:00Z")), new InMemoryOffsetStore(), new RoundRobinAssignor());

    @Test
    @DisplayName("seek rejects an offset below zero or past the end of the partition")
    void seekChecksTheOffset() {
        broker.createTopic("orders", 1);
        broker.publish("orders", "ana", "placed order 1");
        Consumer worker = broker.join("billing", "worker-1", "orders");

        assertThrows(IllegalArgumentException.class, () -> worker.seek(0, -1));
        assertThrows(IllegalArgumentException.class, () -> worker.seek(0, 2));
        assertEquals(0, worker.position(0));
    }

    @Test
    @DisplayName("a member cannot seek a partition it does not read, or after it has left")
    void seekNeedsOwnership() {
        broker.createTopic("orders", 2);
        Consumer first = broker.join("billing", "worker-1", "orders");
        Consumer second = broker.join("billing", "worker-2", "orders");

        assertThrows(IllegalStateException.class, () -> first.seek(1, 0));
        second.leave();
        assertThrows(IllegalStateException.class, () -> second.seek(1, 0));
    }

    @Test
    @DisplayName("seeking to the end offset skips the backlog, so the next poll is empty")
    void seekToTheEnd() {
        broker.createTopic("orders", 1);
        for (int n = 0; n < 3; n++) {
            broker.publish("orders", "ana", "old " + n);
        }
        Consumer worker = broker.join("billing", "worker-1", "orders");

        worker.seek(0, broker.endOffset("orders", 0));

        assertEquals(List.of(), worker.poll(10));
        broker.publish("orders", "ana", "new");
        assertEquals("new", worker.poll(10).get(0).value());
    }
}
