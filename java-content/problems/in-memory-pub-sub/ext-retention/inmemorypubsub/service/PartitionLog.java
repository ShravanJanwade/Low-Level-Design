package inmemorypubsub.service;

import inmemorypubsub.model.Message;
import java.time.Clock;
import java.util.ArrayList;
import java.util.List;

/**
 * One partition's messages in offset order, keeping at least the newest `retention` of them.
 * Offsets stay absolute while old messages drop off the front, so firstOffset moves forward.
 */
final class PartitionLog {
    private final int retention;
    private final List<Message> messages = new ArrayList<>(); // guarded by this
    private long firstOffset; // guarded by this: the offset of messages.get(0)

    PartitionLog(int retention) {
        this.retention = retention;
    }

    /** The offset the next message will get. */
    synchronized long endOffset() {
        return firstOffset + messages.size();
    }

    /** The oldest offset still kept. */
    synchronized long firstOffset() {
        return firstOffset;
    }

    /**
     * Appends a message at the next offset, stamped with the clock's time. Once twice the retention
     * is stored, the oldest messages drop off in one batch, so each append costs O(1) on average.
     */
    synchronized Message append(String topic, int partition, String key, String value, Clock clock) {
        Message message = new Message(topic, partition, endOffset(), key, value, clock.instant());
        messages.add(message);
        if (messages.size() >= 2 * retention) {
            int drop = messages.size() - retention;
            messages.subList(0, drop).clear();
            firstOffset += drop;
        }
        return message;
    }

    /** Up to max messages from offset from on; a read below the first kept offset starts at the first kept message. */
    synchronized List<Message> read(long from, int max) {
        long skip = Math.max(from, firstOffset) - firstOffset;
        int start = (int) Math.min(skip, messages.size());
        int end = (int) Math.min((long) start + max, messages.size());
        return List.copyOf(messages.subList(start, end));
    }
}
