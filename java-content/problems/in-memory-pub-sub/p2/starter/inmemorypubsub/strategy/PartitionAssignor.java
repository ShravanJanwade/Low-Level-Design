package inmemorypubsub.strategy;

import java.util.List;
import java.util.Map;

/** Decides which member of a group reads each partition. Leave this file as it is. */
@FunctionalInterface
public interface PartitionAssignor {
    /**
     * Maps every member to the partitions it reads, each list in ascending order. Every partition
     * goes to exactly one member. The members arrive sorted by id.
     */
    Map<String, List<Integer>> assign(List<String> members, int partitionCount);
}
