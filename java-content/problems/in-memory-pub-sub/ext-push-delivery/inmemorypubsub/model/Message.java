package inmemorypubsub.model;

import java.time.Instant;
import java.util.Objects;

/** One published message: where it sits (topic, partition, offset), its key and value, and when it arrived. */
public record Message(String topic, int partition, long offset, String key, String value, Instant timestamp) {
    public Message {
        Objects.requireNonNull(topic, "topic");
        Objects.requireNonNull(key, "key");
        Objects.requireNonNull(value, "value");
        Objects.requireNonNull(timestamp, "timestamp");
        if (partition < 0 || offset < 0) {
            throw new IllegalArgumentException("Partitions and offsets start at 0, got " + partition + " and " + offset);
        }
    }

    @Override
    public String toString() {
        return topic + "-" + partition + "@" + offset + " " + key + ": " + value;
    }
}
