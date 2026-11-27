package inmemorypubsub.service;

import inmemorypubsub.model.Message;
import java.util.List;

/** A member's handle on its group: it reads only the partitions the group gives it. */
public final class Consumer {
    private final ConsumerGroup group;
    private final String member;

    Consumer(ConsumerGroup group, String member) {
        this.group = group;
        this.member = member;
    }

    /** Up to maxMessages unread messages from this member's partitions, lowest partition first. */
    public List<Message> poll(int maxMessages) {
        return group.poll(member, maxMessages);
    }

    /** The offset the group reads next in the partition. */
    public long position(int partition) {
        return group.position(partition);
    }

    /** The partitions this member reads, in ascending order. */
    public List<Integer> assignment() {
        return group.assignment(member);
    }

    /** Leaves the group, which deals this member's partitions to the others. */
    public void leave() {
        group.leave(member);
    }

    /** Part 3: moves the group's position in one of this member's partitions, so the next poll replays from there. */
    public void seek(int partition, long offset) {
        throw new UnsupportedOperationException(
                "Part 3: check the member owns the partition and the offset is in range, then save it as the position");
    }
}
