package multilevelcache.cache;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.Map;
import multilevelcache.eviction.LruEviction;
import multilevelcache.store.InMemoryStore;
import multilevelcache.write.WriteThrough;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

@Timeout(10)
@DisplayName("MultiLevelCache stats, part 3")
class StatsTest {
    private final InMemoryStore<String, String> store = new InMemoryStore<>(Map.of("latte", "$4.50", "mocha", "$5.00"));
    private final MultiLevelCache<String, String> cache = new MultiLevelCache<>(
            List.of(new CacheLayer<>("L1", 1, new LruEviction<>()), new CacheLayer<>("L2", 2, new LruEviction<>())),
            store, new WriteThrough<>());

    @Test
    @DisplayName("stats count requests, hits at each layer and store loads")
    void countsEveryRead() {
        cache.get("latte");
        cache.get("latte");
        cache.get("mocha");
        cache.get("latte");

        CacheStats stats = cache.stats();

        assertEquals(4, stats.requests());
        assertEquals(Map.of("L1", 1L, "L2", 1L), stats.hitsByLayer());
        assertEquals(2, stats.storeLoads());
    }

    @Test
    @DisplayName("the hit ratio is hits over requests, and zero before any request")
    void hitRatio() {
        assertEquals(0.0, cache.stats().hitRatio());

        cache.get("latte");
        cache.get("latte");
        cache.get("mocha");
        cache.get("latte");

        assertEquals(0.5, cache.stats().hitRatio(), 1e-9);
    }
}
