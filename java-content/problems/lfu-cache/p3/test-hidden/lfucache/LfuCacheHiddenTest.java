package lfucache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LfuCache, part 1, hidden cases")
class LfuCacheHiddenTest {

    @Test
    @DisplayName("a capacity below one is refused")
    void aCapacityBelowOneIsRefused() {
        assertThrows(IllegalArgumentException.class, () -> new LfuCache<String, Integer>(0));
        assertThrows(IllegalArgumentException.class, () -> new LfuCache<String, Integer>(-3));
    }

    @Test
    @DisplayName("null keys and values are refused")
    void nullsAreRefused() {
        LfuCache<String, Integer> cache = new LfuCache<>(2);
        assertThrows(NullPointerException.class, () -> cache.put(null, 1));
        assertThrows(NullPointerException.class, () -> cache.put("ana", null));
        assertThrows(NullPointerException.class, () -> cache.get(null));
        assertThrows(NullPointerException.class, () -> cache.containsKey(null));
        assertThrows(NullPointerException.class, () -> cache.frequency(null));
        assertEquals(0, cache.size());
    }

    @Test
    @DisplayName("when several keys share the lowest count, one of them is evicted and the others stay")
    void aTieEvictsExactlyOneOfTheTiedKeys() {
        LfuCache<String, Integer> cache = new LfuCache<>(3);
        cache.put("ana", 1);
        cache.put("ben", 2);
        cache.put("cara", 3);
        cache.get("ana");

        cache.put("dan", 4);

        assertTrue(cache.containsKey("ana"));
        assertTrue(cache.containsKey("dan"));
        assertTrue(cache.containsKey("ben") ^ cache.containsKey("cara"), "exactly one of ben and cara should go");
        assertEquals(3, cache.size());
    }

    @Test
    @DisplayName("the lowest count moves up when its last key is used")
    void theLowestCountMovesUp() {
        LfuCache<String, Integer> cache = new LfuCache<>(2);
        cache.put("ana", 1);
        cache.put("ben", 2);
        cache.get("ana");
        cache.get("ben");
        cache.get("ben");

        cache.put("cara", 3);

        assertFalse(cache.containsKey("ana"));
        assertTrue(cache.containsKey("ben"));
        assertTrue(cache.containsKey("cara"));
    }

    @Test
    @DisplayName("a key that comes back after eviction starts again from one use")
    void aReturningKeyStartsAgain() {
        LfuCache<String, Integer> cache = new LfuCache<>(1);
        cache.put("ana", 1);
        cache.get("ana");
        cache.get("ana");
        cache.put("ben", 2);

        cache.put("ana", 1);

        assertEquals(1, cache.frequency("ana"));
        assertFalse(cache.containsKey("ben"));
    }

    @Test
    @DisplayName("containsKey and frequency do not count as uses")
    void lookingIsNotAUse() {
        LfuCache<String, Integer> cache = new LfuCache<>(2);
        cache.put("ana", 1);
        cache.put("ben", 2);
        for (int i = 0; i < 3; i++) {
            cache.containsKey("ana");
            cache.frequency("ana");
        }
        cache.get("ben");

        cache.put("cara", 3);

        assertFalse(cache.containsKey("ana"));
        assertTrue(cache.containsKey("ben"));
    }

    @Test
    @DisplayName("a thousand keys through a cache of ten leave exactly ten")
    void aThousandKeysLeaveTen() {
        LfuCache<String, Integer> cache = new LfuCache<>(10);

        for (int i = 0; i < 1_000; i++) {
            cache.put("key" + i, i);
        }

        assertEquals(10, cache.size());
        assertTrue(cache.containsKey("key999"));
    }
}
