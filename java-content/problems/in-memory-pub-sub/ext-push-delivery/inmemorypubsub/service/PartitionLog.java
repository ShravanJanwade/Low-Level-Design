package inmemorypubsub.service;

import inmemorypubsub.model.Message;
import java.time.Clock;
import java.util.ArrayList;
import java.util.List;

/**
 * One partition's messages in offset order: a message's offset is its index in the log. The log's
 * own lock makes taking the next offset and appending one step, so producers never share an offset.
 */
final class PartitionLog {
    private final List<Message> messages = new ArrayList<>(); // guarded by this

    /** The offset the next message will get, which is also how many messages there are. */
    synchronized long endOffset() {
        return messages.size();
    }

    /** Appends a message at the next offset, stamped with the clock's time, and returns it. */
    synchronized Message append(String topic, int partition, String key, String value, Clock clock) {
        Message message = new Message(topic, partition, messages.size(), key, value, clock.instant());
        messages.add(message);
        return message;
    }

    /** Up to max messages starting at offset from; empty when from is at the end. */
    synchronized List<Message> read(long from, int max) {
        int start = (int) Math.min(from, messages.size());
        int end = (int) Math.min((long) start + max, messages.size());
        return List.copyOf(messages.subList(start, end));
    }
}
