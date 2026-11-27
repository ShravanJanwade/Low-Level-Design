package lfucache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LfuCache, part 1")
class LfuCacheTest {

    @Test
    @DisplayName("a full cache evicts the key used least often")
    void evictsTheLeastUsedKey() {
        LfuCache<String, Integer> cache = new LfuCache<>(2);
        cache.put("ana", 1);
        cache.put("ben", 2);
        cache.get("ana");

        cache.put("cara", 3);

        assertFalse(cache.containsKey("ben"));
        assertTrue(cache.containsKey("ana"));
        assertTrue(cache.containsKey("cara"));
        assertEquals(2, cache.size());
    }

    @Test
    @DisplayName("a new key starts with one use, and each get adds one")
    void getCountsAsAUse() {
        LfuCache<String, Integer> cache = new LfuCache<>(2);
        cache.put("ana", 1);
        assertEquals(1, cache.frequency("ana"));

        assertEquals(Optional.of(1), cache.get("ana"));
        assertEquals(Optional.of(1), cache.get("ana"));

        assertEquals(3, cache.frequency("ana"));
    }

    @Test
    @DisplayName("putting a new value for a stored key counts as a use and evicts nothing")
    void replacingAValueIsAUse() {
        LfuCache<String, Integer> cache = new LfuCache<>(2);
        cache.put("ana", 1);
        cache.put("ben", 2);

        cache.put("ana", 10);

        assertEquals(2, cache.size());
        assertEquals(2, cache.frequency("ana"));
        assertTrue(cache.containsKey("ben"));
        assertEquals(Optional.of(10), cache.get("ana"));
    }

    @Test
    @DisplayName("a missing key returns empty and changes nothing")
    void aMissChangesNothing() {
        LfuCache<String, Integer> cache = new LfuCache<>(2);
        cache.put("ana", 1);

        assertEquals(Optional.empty(), cache.get("ben"));

        assertEquals(1, cache.size());
        assertEquals(1, cache.frequency("ana"));
        assertEquals(0, cache.frequency("ben"));
    }

    @Test
    @DisplayName("an evicted key is gone: get returns empty and its count is zero")
    void anEvictedKeyIsGone() {
        LfuCache<String, Integer> cache = new LfuCache<>(1);
        cache.put("ana", 1);

        cache.put("ben", 2);

        assertEquals(Optional.empty(), cache.get("ana"));
        assertEquals(0, cache.frequency("ana"));
        assertEquals(Optional.of(2), cache.get("ben"));
    }

    @Test
    @DisplayName("the key used most survives a stream of new keys")
    void thePopularKeySurvives() {
        LfuCache<String, Integer> cache = new LfuCache<>(3);
        cache.put("/home", 0);
        for (int i = 0; i < 5; i++) {
            cache.get("/home");
        }

        for (int i = 0; i < 20; i++) {
            cache.put("/page" + i, i);
        }

        assertTrue(cache.containsKey("/home"));
        assertEquals(6, cache.frequency("/home"));
        assertEquals(3, cache.size());
    }
}
