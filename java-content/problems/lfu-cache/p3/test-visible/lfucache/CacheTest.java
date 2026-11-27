package lfucache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Cache with a pluggable policy, part 3")
class CacheTest {

    @Test
    @DisplayName("with LfuPolicy, a full cache evicts the key used least often")
    void lfuEvictsTheKeyUsedLeastOften() {
        Cache<String, Integer> cache = new Cache<>(2, new LfuPolicy<>());
        useHomeOftenThenHelpOnce(cache);

        cache.put("/cart", 3);

        assertFalse(cache.containsKey("/help"));
        assertTrue(cache.containsKey("/home"));
        assertTrue(cache.containsKey("/cart"));
    }

    @Test
    @DisplayName("with LruPolicy, the same requests evict the key used least recently, however often it was used")
    void lruEvictsTheKeyUsedLeastRecently() {
        Cache<String, Integer> cache = new Cache<>(2, new LruPolicy<>());
        useHomeOftenThenHelpOnce(cache);

        cache.put("/cart", 3);

        assertFalse(cache.containsKey("/home"));
        assertTrue(cache.containsKey("/help"));
        assertTrue(cache.containsKey("/cart"));
    }

    @Test
    @DisplayName("the cache tells its policy about every new key and every use, and nothing else")
    void theCacheReportsToItsPolicy() {
        RecordingPolicy policy = new RecordingPolicy();
        Cache<String, Integer> cache = new Cache<>(2, policy);

        cache.put("ana", 1);
        assertEquals(Optional.of(1), cache.get("ana"));
        assertEquals(Optional.empty(), cache.get("ben"));
        cache.put("ana", 2);
        cache.containsKey("ana");
        cache.size();
        cache.put("ben", 3);
        cache.put("cara", 4);

        assertEquals(List.of("added ana", "used ana", "used ana", "added ben", "evict", "added cara"), policy.calls);
        assertFalse(cache.containsKey("ana"));
        assertEquals(2, cache.size());
    }

    @Test
    @DisplayName("LruPolicy lists the keys from least to most recently used")
    void lruListsTheLeastRecentFirst() {
        Cache<String, Integer> cache = new Cache<>(3, new LruPolicy<>());
        cache.put("ana", 1);
        cache.put("ben", 2);
        cache.put("cara", 3);

        cache.get("ana");

        assertEquals(List.of("ben", "cara", "ana"), cache.evictionOrder());
    }

    /** /home is stored and used twice more; then /help is stored, so /home is used most but least recently. */
    private static void useHomeOftenThenHelpOnce(Cache<String, Integer> cache) {
        cache.put("/home", 1);
        cache.get("/home");
        cache.get("/home");
        cache.put("/help", 2);
    }

    /** A policy that writes down every call and evicts keys in the order they were added. */
    private static final class RecordingPolicy implements EvictionPolicy<String> {
        private final List<String> calls = new ArrayList<>();
        private final Deque<String> keys = new ArrayDeque<>();

        @Override
        public void keyAdded(String key) {
            calls.add("added " + key);
            keys.addLast(key);
        }

        @Override
        public void keyUsed(String key) {
            calls.add("used " + key);
        }

        @Override
        public String evict() {
            calls.add("evict");
            return keys.removeFirst();
        }

        @Override
        public List<String> evictionOrder() {
            return List.copyOf(keys);
        }
    }
}
