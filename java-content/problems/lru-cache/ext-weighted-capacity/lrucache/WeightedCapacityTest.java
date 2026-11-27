package lrucache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Clock;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LruCache sized by weight")
class WeightedCapacityTest {
    private final List<String> heard = new ArrayList<>();

    private LruCache<String, String> cacheOfWeight(long maxWeight) {
        return new LruCache<>(
                maxWeight,
                (key, value) -> value.length(),
                Clock.systemUTC(),
                (key, value, cause) -> heard.add(key + " " + cause));
    }

    @Test
    @DisplayName("entries are evicted until the total weight fits")
    void evictsUntilTheWeightFits() {
        LruCache<String, String> cache = cacheOfWeight(10);
        cache.put("a", "xxxx");
        cache.put("b", "xxxx");

        cache.put("c", "xxxxxx");

        assertEquals(List.of("c", "b"), cache.keys());
        assertEquals(10, cache.weight());
    }

    @Test
    @DisplayName("one heavy entry can evict several light ones")
    void heavyEntryEvictsSeveral() {
        LruCache<String, String> cache = cacheOfWeight(10);
        cache.put("a", "xx");
        cache.put("b", "xx");
        cache.put("c", "xx");

        cache.put("d", "xxxxxxxx");

        assertEquals(List.of("d", "c"), cache.keys());
        assertEquals(List.of("a CAPACITY", "b CAPACITY"), heard);
    }

    @Test
    @DisplayName("replacing a value with a heavier one can evict other entries")
    void heavierReplacementEvictsOthers() {
        LruCache<String, String> cache = cacheOfWeight(10);
        cache.put("a", "xxxx");
        cache.put("b", "xxxx");

        cache.put("a", "xxxxxxxx");

        assertEquals(List.of("a"), cache.keys());
        assertEquals(8, cache.weight());
    }

    @Test
    @DisplayName("an entry heavier than the whole cache is rejected")
    void tooHeavyEntryIsRejected() {
        LruCache<String, String> cache = cacheOfWeight(10);

        assertThrows(IllegalArgumentException.class, () -> cache.put("a", "x".repeat(11)));
    }

    @Test
    @DisplayName("a cache sized by count still evicts one entry per new key")
    void countedCacheStillWorks() {
        LruCache<String, Integer> cache = new LruCache<>(2);
        cache.put("a", 1);
        cache.put("b", 2);

        cache.put("c", 3);

        assertEquals(List.of("c", "b"), cache.keys());
    }
}
