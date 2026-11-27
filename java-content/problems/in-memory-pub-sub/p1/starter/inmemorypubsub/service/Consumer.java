package inmemorypubsub.service;

import inmemorypubsub.model.Message;
import java.util.List;

/** One subscriber's reading position in every partition of a topic. Each poll moves it forward. */
public final class Consumer {

    /** Up to maxMessages unread messages: partition 0's in offset order, then partition 1's, and so on. */
    public List<Message> poll(int maxMessages) {
        throw new UnsupportedOperationException("Part 1: read from each partition at this consumer's position");
    }

    /** The offset this consumer reads next in the partition. */
    public long position(int partition) {
        throw new UnsupportedOperationException("Part 1: return the next offset to read in the partition");
    }
}
