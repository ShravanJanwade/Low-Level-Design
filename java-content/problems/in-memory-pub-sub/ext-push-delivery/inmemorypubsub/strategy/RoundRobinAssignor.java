package inmemorypubsub.strategy;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Deals partitions to members like cards: partition p goes to the member at index p modulo the member count. */
public final class RoundRobinAssignor implements PartitionAssignor {

    @Override
    public Map<String, List<Integer>> assign(List<String> members, int partitionCount) {
        if (members.isEmpty()) {
            throw new IllegalArgumentException("There is no member to give partitions to");
        }
        Map<String, List<Integer>> dealt = new LinkedHashMap<>();
        members.forEach(member -> dealt.put(member, new ArrayList<>()));
        for (int partition = 0; partition < partitionCount; partition++) {
            dealt.get(members.get(partition % members.size())).add(partition);
        }
        dealt.replaceAll((member, partitions) -> List.copyOf(partitions));
        return Collections.unmodifiableMap(dealt);
    }
}
