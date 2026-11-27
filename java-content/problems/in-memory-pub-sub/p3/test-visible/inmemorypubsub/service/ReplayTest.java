package inmemorypubsub.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import inmemorypubsub.ManualClock;
import inmemorypubsub.model.Message;
import inmemorypubsub.repository.InMemoryOffsetStore;
import inmemorypubsub.strategy.RoundRobinAssignor;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Broker, part 3: replay from an offset")
class ReplayTest {
    private final Broker broker = new Broker(
            new ManualClock(Instant.parse("2026-03-02T09:00:00Z")), new InMemoryOffsetStore(), new RoundRobinAssignor());

    @Test
    @DisplayName("seeking back to an earlier offset replays the messages from there in order")
    void seekBackReplays() {
        broker.createTopic("orders", 1);
        for (int n = 0; n < 4; n++) {
            broker.publish("orders", "ana", "event " + n);
        }
        Consumer worker = broker.join("billing", "worker-1", "orders");
        worker.poll(10);

        worker.seek(0, 1);

        assertEquals(1, worker.position(0));
        assertEquals(List.of(1L, 2L, 3L), worker.poll(10).stream().map(Message::offset).toList());
    }

    @Test
    @DisplayName("a replay in one group does not move any other group")
    void replayIsPerGroup() {
        broker.createTopic("orders", 1);
        broker.publish("orders", "ana", "placed order 1");
        broker.publish("orders", "ana", "paid order 1");
        Consumer billing = broker.join("billing", "worker-1", "orders");
        Consumer audit = broker.join("audit", "worker-1", "orders");
        billing.poll(10);
        audit.poll(10);

        billing.seek(0, 0);

        assertEquals(2, billing.poll(10).size());
        assertEquals(2, audit.position(0));
        assertEquals(List.of(), audit.poll(10));
    }
}
