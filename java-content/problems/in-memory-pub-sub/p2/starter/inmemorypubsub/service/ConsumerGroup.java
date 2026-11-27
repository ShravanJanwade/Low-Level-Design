package inmemorypubsub.service;

import inmemorypubsub.model.Message;
import java.util.ArrayList;
import java.util.List;

/** A named reader of one topic and its position in every partition. In part 1, each group is one subscriber. */
final class ConsumerGroup {
    private final String name;
    private final Topic topic;
    private final long[] positions;

    ConsumerGroup(String name, Topic topic) {
        this.name = name;
        this.topic = topic;
        this.positions = new long[topic.partitionCount()];
    }

    /** Up to max unread messages: partition 0's in offset order, then partition 1's, and so on. */
    List<Message> poll(int max) {
        if (max < 1) {
            throw new IllegalArgumentException("Poll for at least one message, got " + max);
        }
        List<Message> batch = new ArrayList<>();
        for (int p = 0; p < positions.length && batch.size() < max; p++) {
            List<Message> read = topic.partition(p).read(positions[p], max - batch.size());
            positions[p] += read.size();
            batch.addAll(read);
        }
        return List.copyOf(batch);
    }

    /** The offset the group reads next in the partition. */
    long position(int partition) {
        topic.partition(partition);
        return positions[partition];
    }

    @Override
    public String toString() {
        return name + " reading " + topic.name();
    }
}
