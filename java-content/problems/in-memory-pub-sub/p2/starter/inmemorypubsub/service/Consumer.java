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

    /** Part 2: the partitions this member reads, in ascending order. */
    public List<Integer> assignment() {
        throw new UnsupportedOperationException("Part 2: return the partitions the assignor gave this member");
    }

    /** Part 2: leaves the group, which deals this member's partitions to the others. */
    public void leave() {
        throw new UnsupportedOperationException("Part 2: remove the member from its group and deal the partitions again");
    }
}
