package multilevelcache.cache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import multilevelcache.eviction.LruEviction;
import multilevelcache.store.InMemoryStore;
import multilevelcache.write.WriteThrough;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

@Timeout(10)
@DisplayName("MultiLevelCache reads, from part 1")
class MultiLevelCacheTest {
    private final InMemoryStore<String, String> store =
            new InMemoryStore<>(Map.of("latte", "$4.50", "mocha", "$5.00", "cortado", "$4.00"));
    private final CacheLayer<String, String> l1 = new CacheLayer<>("L1", 2, new LruEviction<>());
    private final CacheLayer<String, String> l2 = new CacheLayer<>("L2", 3, new LruEviction<>());
    private final MultiLevelCache<String, String> cache = new MultiLevelCache<>(List.of(l1, l2), store, new WriteThrough<>());

    @Test
    @DisplayName("a read that misses both layers loads from the store and fills both layers")
    void missLoadsAndFills() {
        assertEquals(Optional.of("$4.50"), cache.get("latte"));

        assertEquals(1, store.loads());
        assertTrue(l1.contains("latte"), "copy the loaded value into L1");
        assertTrue(l2.contains("latte"), "copy the loaded value into L2");
    }

    @Test
    @DisplayName("a second read of the same key hits L1 and never touches the store")
    void secondReadHitsL1() {
        cache.get("latte");

        assertEquals(Optional.of("$4.50"), cache.get("latte"));

        assertEquals(1, store.loads());
    }

    @Test
    @DisplayName("a read that misses L1 but hits L2 copies the value up into L1")
    void l2HitFillsL1() {
        l2.store("mocha", "$5.00");

        assertEquals(Optional.of("$5.00"), cache.get("mocha"));

        assertEquals(0, store.loads(), "L2 answered, so the store must not be asked");
        assertTrue(l1.contains("mocha"));
    }

    @Test
    @DisplayName("a key the store does not have reads as empty and fills no layer")
    void unknownKey() {
        assertEquals(Optional.empty(), cache.get("flat white"));

        assertFalse(l1.contains("flat white"));
        assertFalse(l2.contains("flat white"));
    }

    @Test
    @DisplayName("a full layer evicts its least recently used entry")
    void evictsLeastRecentlyUsed() {
        cache.get("latte");
        cache.get("mocha");
        cache.get("latte");

        cache.get("cortado");

        assertTrue(l1.contains("latte"), "latte was used more recently than mocha");
        assertFalse(l1.contains("mocha"), "mocha was the least recently used entry in L1");
        assertTrue(l1.contains("cortado"));
    }

    @Test
    @DisplayName("an entry evicted from L1 is still served from L2, without a store load")
    void evictedFromL1ServedFromL2() {
        cache.get("latte");
        cache.get("mocha");
        cache.get("cortado");
        assertFalse(l1.contains("latte"));

        assertEquals(Optional.of("$4.50"), cache.get("latte"));

        assertEquals(3, store.loads());
        assertTrue(l1.contains("latte"), "the L2 hit is copied back into L1");
    }
}
