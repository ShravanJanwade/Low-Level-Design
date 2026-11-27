package lrucache;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LruCache")
class LruCacheTest {
    @Test
    @DisplayName("get returns the value that put stored")
    void getReturnsStoredValue() {
        LruCache<String, Integer> cache = new LruCache<>(2);

        cache.put("ana", 1);

        assertEquals(Optional.of(1), cache.get("ana"));
    }

    @Test
    @DisplayName("get on a missing key returns an empty Optional")
    void missingKeyIsEmpty() {
        LruCache<String, Integer> cache = new LruCache<>(2);

        assertEquals(Optional.empty(), cache.get("ana"));
    }

    @Test
    @DisplayName("putting into a full cache evicts the least recently used entry")
    void fullCacheEvictsLeastRecentlyUsed() {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("ana", 1);
        cache.put("ben", 2);

        cache.put("cara", 3);

        assertEquals(List.of("cara", "ben"), cache.keys());
    }

    @Test
    @DisplayName("get marks an entry as recently used, so it survives the next eviction")
    void getProtectsFromEviction() {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("ana", 1);
        cache.put("ben", 2);
        cache.get("ana");

        cache.put("cara", 3);

        assertEquals(List.of("cara", "ana"), cache.keys());
    }

    @Test
    @DisplayName("put on an existing key replaces the value without growing the cache")
    void putReplacesValue() {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("ana", 1);

        cache.put("ana", 10);

        assertEquals(Optional.of(10), cache.get("ana"));
        assertEquals(1, cache.size());
    }

    @Test
    @DisplayName("keys lists the entries from most to least recently used")
    void keysInRecencyOrder() {
        LruCache<String, Integer> cache = new LruCache<>(3);
        cache.put("ana", 1);
        cache.put("ben", 2);
        cache.put("cara", 3);

        cache.get("ana");

        assertEquals(List.of("ana", "cara", "ben"), cache.keys());
    }
}
