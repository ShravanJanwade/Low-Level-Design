package inmemorypubsub.service;

import inmemorypubsub.model.Message;
import java.util.List;

/** A subscriber's handle on its group: each poll moves the group's positions forward. */
public final class Consumer {
    private final ConsumerGroup group;

    Consumer(ConsumerGroup group) {
        this.group = group;
    }

    /** Up to maxMessages unread messages: partition 0's in offset order, then partition 1's, and so on. */
    public List<Message> poll(int maxMessages) {
        return group.poll(maxMessages);
    }

    /** The offset this consumer reads next in the partition. */
    public long position(int partition) {
        return group.position(partition);
    }
}
