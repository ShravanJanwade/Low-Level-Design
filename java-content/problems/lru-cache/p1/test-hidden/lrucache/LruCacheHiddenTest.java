package lrucache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LruCache, hidden cases")
class LruCacheHiddenTest {
    @Test
    @DisplayName("a capacity below one is rejected")
    void capacityBelowOne() {
        assertThrows(IllegalArgumentException.class, () -> new LruCache<String, Integer>(0));
    }

    @Test
    @DisplayName("get rejects a null key")
    void getRejectsNullKey() {
        LruCache<String, Integer> cache = new LruCache<>(2);

        assertThrows(NullPointerException.class, () -> cache.get(null));
    }

    @Test
    @DisplayName("put rejects a null key")
    void putRejectsNullKey() {
        LruCache<String, Integer> cache = new LruCache<>(2);

        assertThrows(NullPointerException.class, () -> cache.put(null, 1));
    }

    @Test
    @DisplayName("put rejects a null value")
    void putRejectsNullValue() {
        LruCache<String, Integer> cache = new LruCache<>(2);

        assertThrows(NullPointerException.class, () -> cache.put("ana", null));
    }

    @Test
    @DisplayName("a cache of capacity one keeps only the latest entry")
    void capacityOne() {
        LruCache<String, Integer> cache = new LruCache<>(1);
        cache.put("ana", 1);

        cache.put("ben", 2);

        assertEquals(List.of("ben"), cache.keys());
    }

    @Test
    @DisplayName("updating a key in a full cache evicts nothing")
    void updateInFullCacheEvictsNothing() {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("ana", 1);
        cache.put("ben", 2);

        cache.put("ana", 10);

        assertEquals(List.of("ana", "ben"), cache.keys());
    }

    @Test
    @DisplayName("put on an existing key makes it the most recently used")
    void putMovesKeyToFront() {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("ana", 1);
        cache.put("ben", 2);
        cache.put("ana", 10);

        cache.put("cara", 3);

        assertEquals(List.of("cara", "ana"), cache.keys());
    }

    @Test
    @DisplayName("reading keys does not count as a use")
    void keysIsNotAUse() {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("ana", 1);
        cache.put("ben", 2);
        cache.keys();

        cache.put("cara", 3);

        assertEquals(List.of("cara", "ben"), cache.keys());
    }

    @Test
    @DisplayName("a get that misses leaves the order unchanged")
    void missLeavesOrderUnchanged() {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("ana", 1);
        cache.put("ben", 2);

        cache.get("zed");

        assertEquals(List.of("ben", "ana"), cache.keys());
    }

    @Test
    @DisplayName("keys returns a list that callers cannot change")
    void keysCannotBeChanged() {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("ana", 1);

        assertThrows(UnsupportedOperationException.class, () -> cache.keys().add("zed"));
    }

    @Test
    @DisplayName("keys is a snapshot that later puts do not change")
    void keysIsASnapshot() {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("ana", 1);
        List<String> before = cache.keys();

        cache.put("ben", 2);

        assertEquals(List.of("ana"), before);
    }

    @Test
    @DisplayName("a long run of gets and puts evicts in exactly least recently used order")
    void longRun() {
        LruCache<String, Integer> cache = new LruCache<>(3);
        cache.put("a", 1);
        cache.put("b", 2);
        cache.put("c", 3);
        cache.get("a");
        cache.put("d", 4);
        cache.get("c");

        cache.put("e", 5);

        assertEquals(List.of("e", "c", "d"), cache.keys());
    }

    @Test
    @DisplayName("works with any key and value types")
    void anyKeyAndValueTypes() {
        LruCache<Integer, List<String>> cache = new LruCache<>(2);

        cache.put(7, List.of("latte", "mocha"));

        assertEquals(Optional.of(List.of("latte", "mocha")), cache.get(7));
    }
}
