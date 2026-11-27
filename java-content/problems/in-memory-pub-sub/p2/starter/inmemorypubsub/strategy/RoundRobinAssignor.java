package inmemorypubsub.strategy;

import java.util.List;
import java.util.Map;

/** Deals partitions to members like cards: partition p goes to the member at index p modulo the member count. */
public final class RoundRobinAssignor implements PartitionAssignor {

    @Override
    public Map<String, List<Integer>> assign(List<String> members, int partitionCount) {
        throw new UnsupportedOperationException(
                "Part 2: give partition p to members.get(p % members.size()), and every member an entry");
    }
}
