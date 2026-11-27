package inmemorypubsub.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import inmemorypubsub.ManualClock;
import inmemorypubsub.model.Message;
import inmemorypubsub.repository.InMemoryOffsetStore;
import inmemorypubsub.strategy.RoundRobinAssignor;
import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Broker, part 2: consumer groups")
class ConsumerGroupTest {
    private final Broker broker = new Broker(
            new ManualClock(Instant.parse("2026-03-02T09:00:00Z")), new InMemoryOffsetStore(), new RoundRobinAssignor());

    @Test
    @DisplayName("a group's members split the partitions, and each partition is read by exactly one member")
    void membersSplitThePartitions() {
        broker.createTopic("orders", 3);
        for (int partition = 0; partition < 3; partition++) {
            publishTo(3, partition, "order " + partition);
        }
        Consumer first = broker.join("billing", "worker-1", "orders");
        Consumer second = broker.join("billing", "worker-2", "orders");

        List<Message> firstBatch = first.poll(10);
        List<Message> secondBatch = second.poll(10);

        assertEquals(3, firstBatch.size() + secondBatch.size());
        assertTrue(Collections.disjoint(partitions(firstBatch), partitions(secondBatch)), "a partition was read by both members");
    }

    @Test
    @DisplayName("RoundRobinAssignor deals partitions to members in order of their ids")
    void roundRobinByMemberId() {
        broker.createTopic("orders", 4);
        Consumer c = broker.join("billing", "c", "orders");
        Consumer a = broker.join("billing", "a", "orders");
        Consumer b = broker.join("billing", "b", "orders");

        assertEquals(List.of(0, 3), a.assignment());
        assertEquals(List.of(1), b.assignment());
        assertEquals(List.of(2), c.assignment());
    }

    @Test
    @DisplayName("two groups each receive every message")
    void groupsAreIndependent() {
        broker.createTopic("orders", 2);
        publishTo(2, 0, "first");
        publishTo(2, 1, "second");
        Consumer billing = broker.join("billing", "worker-1", "orders");
        Consumer audit = broker.join("audit", "worker-1", "orders");

        assertEquals(2, billing.poll(10).size());
        assertEquals(2, audit.poll(10).size());
    }

    @Test
    @DisplayName("when a member leaves, its partitions move to the others and continue from the group's position")
    void leaveHandsOverPartitions() {
        broker.createTopic("orders", 2);
        Message zero = publishTo(2, 0, "zero-1");
        publishTo(2, 1, "one-1");
        Consumer first = broker.join("billing", "worker-1", "orders");
        Consumer second = broker.join("billing", "worker-2", "orders");
        second.poll(10);
        Message oneLater = publishTo(2, 1, "one-2");

        second.leave();
        List<Message> taken = first.poll(10);

        assertEquals(List.of(0, 1), first.assignment());
        assertEquals(List.of(zero, oneLater), taken);
    }

    @Test
    @DisplayName("when a member joins, the partitions are dealt again")
    void joinDealsAgain() {
        broker.createTopic("orders", 2);
        Consumer first = broker.join("billing", "worker-1", "orders");
        assertEquals(List.of(0, 1), first.assignment());

        Consumer second = broker.join("billing", "worker-2", "orders");

        assertEquals(List.of(0), first.assignment());
        assertEquals(List.of(1), second.assignment());
    }

    @Test
    @DisplayName("a member with no partitions gets nothing from poll")
    void idleMember() {
        broker.createTopic("orders", 1);
        publishTo(1, 0, "only");
        broker.join("billing", "worker-1", "orders");
        Consumer idle = broker.join("billing", "worker-2", "orders");

        assertEquals(List.of(), idle.assignment());
        assertEquals(List.of(), idle.poll(10));
    }

    private static Set<Integer> partitions(List<Message> batch) {
        return batch.stream().map(Message::partition).collect(Collectors.toSet());
    }

    /** Publishes with the first key whose hash code sends it to the partition. */
    private Message publishTo(int partitionCount, int partition, String value) {
        for (int i = 0; ; i++) {
            String key = "key-" + i;
            if (Math.floorMod(key.hashCode(), partitionCount) == partition) {
                return broker.publish("orders", key, value);
            }
        }
    }
}
