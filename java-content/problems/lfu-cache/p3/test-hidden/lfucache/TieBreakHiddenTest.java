package lfucache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LfuCache ties, part 2, hidden cases")
class TieBreakHiddenTest {

    @Test
    @DisplayName("evictionOrder does not count as a use and cannot be changed")
    void evictionOrderIsASnapshot() {
        LfuCache<String, Integer> cache = new LfuCache<>(2);
        cache.put("ana", 1);
        cache.put("ben", 2);
        List<String> order = cache.evictionOrder();
        cache.evictionOrder();
        cache.evictionOrder();

        assertThrows(UnsupportedOperationException.class, () -> order.add("cara"));
        assertEquals(1, cache.frequency("ana"));
        cache.put("cara", 3);
        assertFalse(cache.containsKey("ana"));
    }

    @Test
    @DisplayName("replacing a value makes the key the most recent of its new count")
    void replacingMakesTheKeyRecent() {
        LfuCache<String, Integer> cache = new LfuCache<>(3);
        cache.put("ana", 1);
        cache.put("ben", 2);
        cache.put("cara", 3);
        cache.get("ben");

        cache.put("ana", 10);

        assertEquals(List.of("cara", "ben", "ana"), cache.evictionOrder());
    }

    @Test
    @DisplayName("an empty cache has an empty eviction order")
    void anEmptyCacheHasNoOrder() {
        assertEquals(List.of(), new LfuCache<String, Integer>(3).evictionOrder());
    }

    @Test
    @DisplayName("the policy evicts keys in exactly the order evictionOrder lists them")
    void evictFollowsTheListedOrder() {
        LfuPolicy<String> policy = new LfuPolicy<>();
        for (String key : List.of("ana", "ben", "cara", "dan")) {
            policy.keyAdded(key);
        }
        policy.keyUsed("ben");
        policy.keyUsed("cara");
        policy.keyUsed("cara");
        policy.keyUsed("ana");
        List<String> order = policy.evictionOrder();
        assertEquals(List.of("dan", "ben", "ana", "cara"), order);

        List<String> evicted = new ArrayList<>();
        for (int i = 0; i < order.size(); i++) {
            evicted.add(policy.evict());
        }

        assertEquals(order, evicted);
    }

    @Test
    @DisplayName("the cache matches a slow, obviously correct model over two thousand random requests")
    void matchesASimpleModel() {
        Random random = new Random(17);
        LfuCache<String, Integer> cache = new LfuCache<>(4);
        Model model = new Model(4);

        for (int i = 0; i < 2_000; i++) {
            String key = "k" + random.nextInt(10);
            if (random.nextBoolean()) {
                cache.get(key);
                model.get(key);
            } else {
                cache.put(key, i);
                model.put(key);
            }
            assertEquals(model.order(), cache.evictionOrder(), "after request " + i);
        }
    }

    /** Counts uses and remembers when each key was last used, then sorts every key: easy to trust, O(n log n). */
    private static final class Model {
        private final int capacity;
        private final Map<String, long[]> countAndLastUse = new HashMap<>();
        private long tick;

        Model(int capacity) {
            this.capacity = capacity;
        }

        void get(String key) {
            long[] stats = countAndLastUse.get(key);
            if (stats != null) {
                stats[0]++;
                stats[1] = ++tick;
            }
        }

        void put(String key) {
            if (countAndLastUse.containsKey(key)) {
                get(key);
                return;
            }
            if (countAndLastUse.size() == capacity) {
                countAndLastUse.remove(order().get(0));
            }
            countAndLastUse.put(key, new long[] {1, ++tick});
        }

        List<String> order() {
            return countAndLastUse.entrySet().stream()
                    .sorted(Comparator.comparingLong((Map.Entry<String, long[]> e) -> e.getValue()[0])
                            .thenComparingLong(e -> e.getValue()[1]))
                    .map(Map.Entry::getKey)
                    .toList();
        }
    }
}
