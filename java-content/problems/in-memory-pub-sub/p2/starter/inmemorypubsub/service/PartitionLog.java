package inmemorypubsub.service;

import inmemorypubsub.model.Message;
import java.util.ArrayList;
import java.util.List;

/** One partition's messages in offset order: a message's offset is its index in the log. */
final class PartitionLog {
    private final List<Message> messages = new ArrayList<>();

    /** The offset the next message will get, which is also how many messages there are. */
    long endOffset() {
        return messages.size();
    }

    /** Adds a message at the end. Its offset must be the end offset, so the log never has a gap or a repeat. */
    void append(Message message) {
        if (message.offset() != messages.size()) {
            throw new IllegalStateException("Expected offset " + messages.size() + ", got " + message.offset());
        }
        messages.add(message);
    }

    /** Up to max messages starting at offset from; empty when from is at the end. */
    List<Message> read(long from, int max) {
        int start = (int) Math.min(from, messages.size());
        int end = (int) Math.min((long) start + max, messages.size());
        return List.copyOf(messages.subList(start, end));
    }
}
