package inmemorypubsub.service;

import java.util.ArrayList;
import java.util.List;

/** A named topic: a fixed number of partitions, each a log that keeps at least `retention` messages. */
final class Topic {
    private final String name;
    private final List<PartitionLog> partitions = new ArrayList<>();

    Topic(String name, int partitionCount, int retention) {
        this.name = name;
        for (int i = 0; i < partitionCount; i++) {
            partitions.add(new PartitionLog(retention));
        }
    }

    String name() {
        return name;
    }

    int partitionCount() {
        return partitions.size();
    }

    /** The partition's log. Throws IllegalArgumentException for a partition the topic does not have. */
    PartitionLog partition(int index) {
        if (index < 0 || index >= partitions.size()) {
            throw new IllegalArgumentException(name + " has partitions 0 to " + (partitions.size() - 1) + ", not " + index);
        }
        return partitions.get(index);
    }

    /** The partition a key's messages go to: the key's hash code modulo the partition count. */
    int partitionFor(String key) {
        return Math.floorMod(key.hashCode(), partitions.size());
    }
}
