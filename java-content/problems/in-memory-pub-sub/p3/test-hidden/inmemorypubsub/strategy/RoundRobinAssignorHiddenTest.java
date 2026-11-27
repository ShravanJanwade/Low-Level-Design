package inmemorypubsub.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("RoundRobinAssignor, hidden cases")
class RoundRobinAssignorHiddenTest {
    private final PartitionAssignor assignor = new RoundRobinAssignor();

    @Test
    @DisplayName("RoundRobinAssignor leaves the extra members empty when there are more members than partitions")
    void moreMembersThanPartitions() {
        Map<String, List<Integer>> dealt = assignor.assign(List.of("a", "b", "c"), 2);

        assertEquals(Map.of("a", List.of(0), "b", List.of(1), "c", List.of()), dealt);
    }

    @Test
    @DisplayName("RoundRobinAssignor gives every partition to exactly one member")
    void everyPartitionOnce() {
        Map<String, List<Integer>> dealt = assignor.assign(List.of("a", "b"), 5);

        assertEquals(Map.of("a", List.of(0, 2, 4), "b", List.of(1, 3)), dealt);
    }
}
