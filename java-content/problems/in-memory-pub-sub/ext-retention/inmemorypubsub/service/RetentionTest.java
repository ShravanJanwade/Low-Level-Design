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

@DisplayName("Broker with retention")
class RetentionTest {
    private final Broker broker = new Broker(
            new ManualClock(Instant.parse("2026-03-02T09:00:00Z")), new InMemoryOffsetStore(), new RoundRobinAssignor());

    @Test
    @DisplayName("a partition keeps at least its retention, and a late reader starts at the first kept offset")
    void lateReaderStartsAtTheFirstKeptOffset() {
        broker.createTopic("clicks", 1, 3);
        for (int n = 0; n < 8; n++) {
            broker.publish("clicks", "page", "click " + n);
        }

        List<Message> kept = broker.subscribe("late", "clicks").poll(10);

        assertEquals(List.of(3L, 4L, 5L, 6L, 7L), kept.stream().map(Message::offset).toList());
        assertEquals(8, broker.endOffset("clicks", 0));
    }

    @Test
    @DisplayName("a group that fell behind skips the dropped messages and moves past the last one it got")
    void slowGroupSkipsAhead() {
        broker.createTopic("clicks", 1, 3);
        broker.publish("clicks", "page", "click 0");
        Consumer slow = broker.subscribe("slow", "clicks");
        slow.poll(1);
        for (int n = 1; n < 8; n++) {
            broker.publish("clicks", "page", "click " + n);
        }

        List<Message> caughtUp = slow.poll(10);

        assertEquals(3, caughtUp.get(0).offset());
        assertEquals(8, slow.position(0));
    }
}
