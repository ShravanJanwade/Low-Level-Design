package inmemorypubsub.service;

import inmemorypubsub.model.Message;
import java.time.Clock;

/** Holds topics and their partition logs: producers publish to it, and subscribers read at their own pace. */
public final class Broker {

    public Broker(Clock clock) {
        throw new UnsupportedOperationException("Part 1: keep the clock and an empty set of topics");
    }

    /** Creates a topic with a fixed number of partitions. */
    public void createTopic(String name, int partitions) {
        throw new UnsupportedOperationException("Part 1: create a topic with that many empty partitions");
    }

    /** Appends the message to the partition its key maps to and returns it with its offset. */
    public Message publish(String topicName, String key, String value) {
        throw new UnsupportedOperationException(
                "Part 1: pick the partition from the key, give the message the next offset and the clock's time");
    }

    /** A new reader of every partition of the topic, starting at offset 0. */
    public Consumer subscribe(String subscriber, String topicName) {
        throw new UnsupportedOperationException("Part 1: return a consumer that starts at offset 0 everywhere");
    }

    /** How many messages the partition holds, which is the offset the next one will get. */
    public long endOffset(String topicName, int partition) {
        throw new UnsupportedOperationException("Part 1: count the messages in the partition");
    }
}
