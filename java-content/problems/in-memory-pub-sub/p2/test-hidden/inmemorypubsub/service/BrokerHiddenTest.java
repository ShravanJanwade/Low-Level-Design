package inmemorypubsub.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemorypubsub.ManualClock;
import inmemorypubsub.exception.TopicNotFoundException;
import inmemorypubsub.model.Message;
import inmemorypubsub.repository.InMemoryOffsetStore;
import inmemorypubsub.strategy.RoundRobinAssignor;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Broker, part 1, hidden cases")
class BrokerHiddenTest {
    private final Broker broker = new Broker(
            new ManualClock(Instant.parse("2026-03-02T09:00:00Z")), new InMemoryOffsetStore(), new RoundRobinAssignor());

    @Test
    @DisplayName("publishing or subscribing to an unknown topic throws TopicNotFoundException")
    void unknownTopic() {
        assertThrows(TopicNotFoundException.class, () -> broker.publish("nope", "ana", "hello"));
        assertThrows(TopicNotFoundException.class, () -> broker.subscribe("billing", "nope"));
        assertThrows(TopicNotFoundException.class, () -> broker.endOffset("nope", 0));
    }

    @Test
    @DisplayName("a topic needs a name, at least one partition, and a name no other topic has")
    void createTopicChecks() {
        broker.createTopic("orders", 2);

        assertThrows(IllegalArgumentException.class, () -> broker.createTopic(" ", 2));
        assertThrows(IllegalArgumentException.class, () -> broker.createTopic("payments", 0));
        assertThrows(IllegalArgumentException.class, () -> broker.createTopic("orders", 4));
    }

    @Test
    @DisplayName("a message needs a key and a value")
    void messageNeedsKeyAndValue() {
        broker.createTopic("orders", 1);

        assertThrows(IllegalArgumentException.class, () -> broker.publish("orders", "", "hello"));
        assertThrows(NullPointerException.class, () -> broker.publish("orders", null, "hello"));
        assertThrows(NullPointerException.class, () -> broker.publish("orders", "ana", null));
        assertEquals(0, broker.endOffset("orders", 0));
    }

    @Test
    @DisplayName("poll rejects a maximum below one")
    void pollNeedsAPositiveMaximum() {
        broker.createTopic("orders", 1);
        Consumer billing = broker.subscribe("billing", "orders");

        assertThrows(IllegalArgumentException.class, () -> billing.poll(0));
    }

    @Test
    @DisplayName("position rejects a partition the topic does not have")
    void positionChecksThePartition() {
        broker.createTopic("orders", 2);
        Consumer billing = broker.subscribe("billing", "orders");

        assertThrows(IllegalArgumentException.class, () -> billing.position(2));
        assertThrows(IllegalArgumentException.class, () -> billing.position(-1));
    }

    @Test
    @DisplayName("polling a topic with no messages returns an empty list")
    void emptyTopic() {
        broker.createTopic("orders", 3);

        assertEquals(List.of(), broker.subscribe("billing", "orders").poll(5));
    }

    @Test
    @DisplayName("a subscriber name can read a topic only once")
    void subscriberNamesAreUnique() {
        broker.createTopic("orders", 1);
        broker.createTopic("payments", 1);
        broker.subscribe("billing", "orders");

        assertThrows(IllegalArgumentException.class, () -> broker.subscribe("billing", "orders"));
        assertEquals(List.of(), broker.subscribe("billing", "payments").poll(1));
    }

    @Test
    @DisplayName("endOffset counts the messages in each partition")
    void endOffsetPerPartition() {
        broker.createTopic("orders", 2);
        Message message = broker.publish("orders", "ana", "placed order 1");
        broker.publish("orders", "ana", "paid order 1");

        assertEquals(2, broker.endOffset("orders", message.partition()));
        assertEquals(0, broker.endOffset("orders", 1 - message.partition()));
    }

    @Test
    @DisplayName("a subscriber that arrives late still reads from offset 0")
    void lateSubscriberStartsAtZero() {
        broker.createTopic("orders", 1);
        broker.publish("orders", "ana", "placed order 1");
        broker.publish("orders", "ana", "paid order 1");

        Consumer late = broker.subscribe("late", "orders");

        assertEquals(List.of(0L, 1L), late.poll(10).stream().map(Message::offset).toList());
    }

    @Test
    @DisplayName("a message published after a poll is read by the next poll")
    void laterMessagesAreRead() {
        broker.createTopic("orders", 1);
        Consumer billing = broker.subscribe("billing", "orders");
        broker.publish("orders", "ana", "placed order 1");
        billing.poll(10);

        Message later = broker.publish("orders", "ana", "paid order 1");

        assertEquals(List.of(later), billing.poll(10));
    }
}
