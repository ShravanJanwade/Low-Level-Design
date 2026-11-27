package lfucache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LfuCache ties, part 2")
class TieBreakTest {

    @Test
    @DisplayName("among keys used equally often, the one used least recently is evicted")
    void aTieGoesToTheLeastRecentlyUsed() {
        LfuCache<String, Integer> cache = new LfuCache<>(2);
        cache.put("ana", 1);
        cache.put("ben", 2);
        cache.get("ana");
        cache.get("ben");

        cache.put("cara", 3);

        assertFalse(cache.containsKey("ana"));
        assertTrue(cache.containsKey("ben"));
        assertTrue(cache.containsKey("cara"));
    }

    @Test
    @DisplayName("a new key in a full cache evicts the oldest of the keys used once")
    void aNewKeyEvictsTheOldestSingleUseKey() {
        LfuCache<String, Integer> cache = new LfuCache<>(3);
        cache.put("ana", 1);
        cache.put("ben", 2);
        cache.put("cara", 3);

        cache.put("dan", 4);

        assertEquals(List.of("ben", "cara", "dan"), cache.evictionOrder());
    }

    @Test
    @DisplayName("the classic example: put 1, put 2, get 1, put 3, get 2, get 3, put 4, get 1, get 3, get 4")
    void theClassicExample() {
        LfuCache<Integer, Integer> cache = new LfuCache<>(2);
        cache.put(1, 1);
        cache.put(2, 2);
        assertEquals(Optional.of(1), cache.get(1));
        cache.put(3, 3);
        assertEquals(Optional.empty(), cache.get(2), "2 was used once and 1 twice, so 2 went");
        assertEquals(Optional.of(3), cache.get(3));
        cache.put(4, 4);
        assertEquals(Optional.empty(), cache.get(1), "1 and 3 were both used twice, and 1 less recently, so 1 went");
        assertEquals(Optional.of(3), cache.get(3));
        assertEquals(Optional.of(4), cache.get(4));
    }

    @Test
    @DisplayName("evictionOrder lists the lowest count first, and the least recently used first within a count")
    void evictionOrderListsTheNextToGoFirst() {
        LfuCache<String, Integer> cache = new LfuCache<>(4);
        cache.put("ana", 1);
        cache.put("ben", 2);
        cache.put("cara", 3);
        cache.put("dan", 4);
        cache.get("cara");
        cache.get("ana");
        cache.get("cara");

        assertEquals(List.of("ben", "dan", "ana", "cara"), cache.evictionOrder());
    }
}
