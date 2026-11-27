package inmemorypubsub.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import inmemorypubsub.ManualClock;
import inmemorypubsub.model.Message;
import inmemorypubsub.repository.InMemoryOffsetStore;
import inmemorypubsub.strategy.RoundRobinAssignor;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Broker, part 1")
class BrokerTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final Broker broker = new Broker(clock, new InMemoryOffsetStore(), new RoundRobinAssignor());

    @Test
    @DisplayName("the first message in a partition gets offset 0, and each one after it the next offset")
    void offsetsCountUp() {
        broker.createTopic("orders", 1);

        Message first = broker.publish("orders", "ana", "placed order 1");
        Message second = broker.publish("orders", "ben", "placed order 2");

        assertEquals(0, first.offset());
        assertEquals(1, second.offset());
        assertEquals(2, broker.endOffset("orders", 0));
    }

    @Test
    @DisplayName("a key's messages always land in the same partition: its hash code modulo the partition count")
    void keyPicksThePartition() {
        broker.createTopic("orders", 3);

        Message placed = broker.publish("orders", "chen", "placed order 3");
        Message paid = broker.publish("orders", "chen", "paid order 3");

        assertEquals(Math.floorMod("chen".hashCode(), 3), placed.partition());
        assertEquals(placed.partition(), paid.partition());
        assertEquals(List.of(0L, 1L), List.of(placed.offset(), paid.offset()));
    }

    @Test
    @DisplayName("a message carries the time the clock gave when it was published")
    void timestampFromTheClock() {
        broker.createTopic("orders", 1);
        clock.advance(Duration.ofMinutes(5));

        Message message = broker.publish("orders", "ana", "placed order 1");

        assertEquals(NINE_AM.plus(Duration.ofMinutes(5)), message.timestamp());
    }

    @Test
    @DisplayName("a subscriber polls messages in offset order, and its position moves past them")
    void pollInOffsetOrder() {
        broker.createTopic("orders", 1);
        Message first = broker.publish("orders", "ana", "placed order 1");
        Message second = broker.publish("orders", "ana", "paid order 1");
        Consumer billing = broker.subscribe("billing", "orders");

        List<Message> batch = billing.poll(10);

        assertEquals(List.of(first, second), batch);
        assertEquals(2, billing.position(0));
    }

    @Test
    @DisplayName("poll returns at most maxMessages, and the next poll continues where it stopped")
    void pollInBatches() {
        broker.createTopic("orders", 1);
        for (int i = 1; i <= 5; i++) {
            broker.publish("orders", "ana", "event " + i);
        }
        Consumer billing = broker.subscribe("billing", "orders");

        List<Message> first = billing.poll(2);
        List<Message> second = billing.poll(2);

        assertEquals(List.of(0L, 1L), first.stream().map(Message::offset).toList());
        assertEquals(List.of(2L, 3L), second.stream().map(Message::offset).toList());
    }

    @Test
    @DisplayName("two subscribers read the same messages independently")
    void subscribersAreIndependent() {
        broker.createTopic("orders", 1);
        broker.publish("orders", "ana", "placed order 1");
        broker.publish("orders", "ben", "placed order 2");
        Consumer billing = broker.subscribe("billing", "orders");
        Consumer audit = broker.subscribe("audit", "orders");

        List<Message> billed = billing.poll(10);
        List<Message> audited = audit.poll(1);

        assertEquals(2, billed.size());
        assertEquals(List.of(billed.get(0)), audited);
        assertEquals(1, audit.position(0));
    }

    @Test
    @DisplayName("poll takes partition 0's messages before partition 1's")
    void partitionsInOrder() {
        broker.createTopic("orders", 2);
        Message toOne = publishTo(1, "late");
        Message toZero = publishTo(0, "early");
        Consumer billing = broker.subscribe("billing", "orders");

        assertEquals(List.of(toZero, toOne), billing.poll(10));
    }

    /** Publishes with the first key whose hash code sends it to the partition. */
    private Message publishTo(int partition, String value) {
        for (int i = 0; ; i++) {
            String key = "key-" + i;
            if (Math.floorMod(key.hashCode(), 2) == partition) {
                return broker.publish("orders", key, value);
            }
        }
    }
}
