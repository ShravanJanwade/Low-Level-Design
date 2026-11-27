package inmemorypubsub.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemorypubsub.ManualClock;
import inmemorypubsub.exception.TopicNotFoundException;
import inmemorypubsub.model.Message;
import inmemorypubsub.repository.InMemoryOffsetStore;
import inmemorypubsub.strategy.PartitionAssignor;
import inmemorypubsub.strategy.RoundRobinAssignor;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Broker, part 2, hidden cases")
class ConsumerGroupHiddenTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final InMemoryOffsetStore store = new InMemoryOffsetStore();
    private final Broker broker = new Broker(clock, store, new RoundRobinAssignor());

    @Test
    @DisplayName("the same member cannot join a group twice")
    void noDuplicateMembers() {
        broker.createTopic("orders", 2);
        broker.join("billing", "worker-1", "orders");

        assertThrows(IllegalArgumentException.class, () -> broker.join("billing", "worker-1", "orders"));
    }

    @Test
    @DisplayName("a member that has left can no longer poll, see its partitions or leave again")
    void leftMemberIsDone() {
        broker.createTopic("orders", 2);
        Consumer worker = broker.join("billing", "worker-1", "orders");
        worker.leave();

        assertThrows(IllegalStateException.class, () -> worker.poll(10));
        assertThrows(IllegalStateException.class, worker::assignment);
        assertThrows(IllegalStateException.class, worker::leave);
    }

    @Test
    @DisplayName("a group's positions are kept in the offset store it was given")
    void positionsLiveInTheStore() {
        broker.createTopic("orders", 1);
        broker.publish("orders", "ana", "placed order 1");
        broker.publish("orders", "ana", "paid order 1");
        Consumer worker = broker.join("billing", "worker-1", "orders");

        worker.poll(10);

        assertEquals(2, store.position("billing", "orders", 0));
        assertEquals(2, worker.position(0));
    }

    @Test
    @DisplayName("a new member continues from where the group stopped, not from offset 0")
    void positionBelongsToTheGroup() {
        broker.createTopic("orders", 1);
        broker.publish("orders", "ana", "placed order 1");
        Consumer first = broker.join("billing", "worker-1", "orders");
        first.poll(10);
        first.leave();
        Message later = broker.publish("orders", "ana", "paid order 1");

        Consumer second = broker.join("billing", "worker-2", "orders");

        assertEquals(List.of(later), second.poll(10));
    }

    @Test
    @DisplayName("poll caps the batch at maxMessages across the member's partitions")
    void pollCapsTheBatch() {
        broker.createTopic("orders", 2);
        for (int i = 0; i < 3; i++) {
            publishTo(0, "zero-" + i);
            publishTo(1, "one-" + i);
        }
        Consumer worker = broker.join("billing", "worker-1", "orders");

        List<Message> first = worker.poll(4);
        List<Message> second = worker.poll(10);

        assertEquals(List.of("zero-0", "zero-1", "zero-2", "one-0"), first.stream().map(Message::value).toList());
        assertEquals(List.of("one-1", "one-2"), second.stream().map(Message::value).toList());
    }

    @Test
    @DisplayName("the group rejects an assignment that gives a partition to two members or to nobody")
    void checksTheAssignorsAnswer() {
        PartitionAssignor everyoneGetsZero =
                (members, count) -> members.stream().collect(Collectors.toMap(Function.identity(), m -> List.of(0)));
        Broker greedy = new Broker(clock, new InMemoryOffsetStore(), everyoneGetsZero);
        greedy.createTopic("orders", 1);
        Consumer first = greedy.join("billing", "worker-1", "orders");
        PartitionAssignor forgetful = (members, count) -> Map.of(members.get(0), List.of(0));
        Broker lossy = new Broker(clock, new InMemoryOffsetStore(), forgetful);
        lossy.createTopic("orders", 2);

        assertThrows(IllegalStateException.class, () -> greedy.join("billing", "worker-2", "orders"));
        assertEquals(List.of(0), first.assignment());
        assertThrows(IllegalStateException.class, () -> lossy.join("billing", "worker-1", "orders"));
    }

    @Test
    @DisplayName("joining needs a group name, a member name and a topic that exists")
    void joinChecks() {
        broker.createTopic("orders", 1);

        assertThrows(IllegalArgumentException.class, () -> broker.join(" ", "worker-1", "orders"));
        assertThrows(IllegalArgumentException.class, () -> broker.join("billing", "", "orders"));
        assertThrows(TopicNotFoundException.class, () -> broker.join("billing", "worker-1", "nope"));
    }

    @Test
    @DisplayName("the same group name on two topics keeps two separate positions")
    void groupPerTopic() {
        broker.createTopic("orders", 1);
        broker.createTopic("payments", 1);
        broker.publish("orders", "ana", "placed order 1");
        broker.publish("payments", "ana", "paid 1200 cents");
        Consumer orders = broker.join("billing", "worker-1", "orders");
        Consumer payments = broker.join("billing", "worker-1", "payments");

        orders.poll(10);

        assertEquals(1, orders.position(0));
        assertEquals(0, payments.position(0));
        assertEquals("paid 1200 cents", payments.poll(10).get(0).value());
    }

    @Test
    @DisplayName("a subscriber is a group of one that reads every partition")
    void subscriberIsAGroupOfOne() {
        broker.createTopic("orders", 3);

        Consumer audit = broker.subscribe("audit", "orders");

        assertEquals(List.of(0, 1, 2), audit.assignment());
    }

    /** Publishes to a two-partition topic with the first key whose hash code sends it to the partition. */
    private void publishTo(int partition, String value) {
        for (int i = 0; ; i++) {
            String key = "key-" + i;
            if (Math.floorMod(key.hashCode(), 2) == partition) {
                broker.publish("orders", key, value);
                return;
            }
        }
    }
}
