package inmemorypubsub.repository;

/**
 * Where each group's position in each partition lives, so a position outlives any one member and
 * could later move to a database. Leave this file as it is.
 */
public interface OffsetStore {
    /** The offset the group reads next in the partition; 0 when nothing has been saved. */
    long position(String group, String topic, int partition);

    /** Saves the offset the group reads next in the partition. */
    void save(String group, String topic, int partition, long offset);
}
