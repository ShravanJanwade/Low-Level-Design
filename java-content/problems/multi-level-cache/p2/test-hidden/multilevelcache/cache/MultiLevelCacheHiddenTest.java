package multilevelcache.cache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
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
@DisplayName("MultiLevelCache reads, from part 1, hidden cases")
class MultiLevelCacheHiddenTest {
    private final InMemoryStore<String, String> store = new InMemoryStore<>(Map.of("latte", "$4.50", "mocha", "$5.00"));

    @Test
    @DisplayName("rejects no layers, a capacity below one, and missing parts")
    void validation() {
        assertThrows(IllegalArgumentException.class, () -> new MultiLevelCache<String, String>(List.of(), store, new WriteThrough<>()));
        assertThrows(IllegalArgumentException.class, () -> new CacheLayer<String, String>("L1", 0, new LruEviction<>()));
        assertThrows(NullPointerException.class, () -> new CacheLayer<String, String>(null, 2, new LruEviction<>()));
        assertThrows(NullPointerException.class, () -> new CacheLayer<String, String>("L1", 2, null));
        assertThrows(NullPointerException.class, () -> new MultiLevelCache<>(List.of(layer("L1", 2)), null, new WriteThrough<>()));
    }

    @Test
    @DisplayName("get rejects a null key")
    void nullKey() {
        MultiLevelCache<String, String> cache = new MultiLevelCache<>(List.of(layer("L1", 2)), store, new WriteThrough<>());

        assertThrows(NullPointerException.class, () -> cache.get(null));
    }

    @Test
    @DisplayName("storing into a full layer returns the entry it evicted")
    void storeReturnsEvicted() {
        CacheLayer<String, String> layer = layer("L1", 1);

        assertEquals(Optional.empty(), layer.store("latte", "$4.50"));
        assertEquals(Optional.of(Map.entry("latte", "$4.50")), layer.store("mocha", "$5.00"));
        assertEquals(1, layer.size());
    }

    @Test
    @DisplayName("storing an existing key replaces its value without evicting anything")
    void storeReplaces() {
        CacheLayer<String, String> layer = layer("L1", 1);
        layer.store("latte", "$4.50");

        assertEquals(Optional.empty(), layer.store("latte", "$4.75"));
        assertEquals(Optional.of("$4.75"), layer.lookUp("latte"));
    }

    @Test
    @DisplayName("a read counts as a use, so the layer evicts something else")
    void readCountsAsUse() {
        CacheLayer<String, String> layer = layer("L1", 2);
        layer.store("latte", "$4.50");
        layer.store("mocha", "$5.00");
        layer.lookUp("latte");

        assertEquals(Optional.of(Map.entry("mocha", "$5.00")), layer.store("cortado", "$4.00"));
        assertTrue(layer.contains("latte"));
    }

    @Test
    @DisplayName("with three layers, a store hit fills all three and an L3 hit fills L1 and L2")
    void threeLayers() {
        CacheLayer<String, String> l1 = layer("L1", 1);
        CacheLayer<String, String> l2 = layer("L2", 2);
        CacheLayer<String, String> l3 = layer("L3", 4);
        MultiLevelCache<String, String> cache = new MultiLevelCache<>(List.of(l1, l2, l3), store, new WriteThrough<>());

        cache.get("latte");
        assertTrue(l1.contains("latte") && l2.contains("latte") && l3.contains("latte"));

        l3.store("mocha", "$5.00");
        cache.get("mocha");
        assertTrue(l1.contains("mocha") && l2.contains("mocha"));
        assertFalse(l1.contains("latte"), "L1 holds one entry, so mocha pushed latte out");
        assertEquals(1, store.loads());
    }

    private static CacheLayer<String, String> layer(String name, int capacity) {
        return new CacheLayer<>(name, capacity, new LruEviction<>());
    }
}
