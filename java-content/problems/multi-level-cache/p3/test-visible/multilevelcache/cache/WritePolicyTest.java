package multilevelcache.cache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import multilevelcache.eviction.LruEviction;
import multilevelcache.store.InMemoryStore;
import multilevelcache.write.WriteBack;
import multilevelcache.write.WritePolicy;
import multilevelcache.write.WriteThrough;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

/** Every cache here has an L1 of one entry and an L2 of two, so the third distinct key pushes one out of L2. */
@Timeout(10)
@DisplayName("MultiLevelCache writes, from part 2")
class WritePolicyTest {
    private final InMemoryStore<String, String> store = new InMemoryStore<>(Map.of("latte", "$4.50", "mocha", "$5.00"));
    private final CacheLayer<String, String> l1 = new CacheLayer<>("L1", 1, new LruEviction<>());
    private final CacheLayer<String, String> l2 = new CacheLayer<>("L2", 2, new LruEviction<>());

    @Test
    @DisplayName("write-through saves every put to the store at once")
    void writeThroughSavesAtOnce() {
        MultiLevelCache<String, String> cache = cache(new WriteThrough<>());

        cache.put("latte", "$4.75");

        assertEquals(Optional.of("$4.75"), store.peek("latte"));
        assertEquals(1, store.saves());
    }

    @Test
    @DisplayName("a put writes the value into every layer")
    void putReachesEveryLayer() {
        MultiLevelCache<String, String> cache = cache(new WriteThrough<>());

        cache.put("latte", "$4.75");

        assertEquals(Optional.of("$4.75"), l1.lookUp("latte"));
        assertEquals(Optional.of("$4.75"), l2.lookUp("latte"));
    }

    @Test
    @DisplayName("write-back keeps a put out of the store until flush")
    void writeBackWaitsForFlush() {
        MultiLevelCache<String, String> cache = cache(new WriteBack<>());

        cache.put("latte", "$4.75");
        assertEquals(Optional.of("$4.50"), store.peek("latte"), "write-back must not save at once");

        cache.flush();
        assertEquals(Optional.of("$4.75"), store.peek("latte"));
    }

    @Test
    @DisplayName("a read after a write-back put returns the new value while the store still has the old one")
    void readSeesUnsavedWrite() {
        MultiLevelCache<String, String> cache = cache(new WriteBack<>());

        cache.put("latte", "$4.75");

        assertEquals(Optional.of("$4.75"), cache.get("latte"));
        assertEquals(Optional.of("$4.50"), store.peek("latte"));
    }

    @Test
    @DisplayName("write-back saves a pending value when the last layer evicts it")
    void writeBackSavesOnEviction() {
        MultiLevelCache<String, String> cache = cache(new WriteBack<>());
        cache.put("latte", "$4.75");
        cache.put("mocha", "$5.25");

        cache.put("chai", "$3.95");

        assertTrue(!l2.contains("latte"), "L2 holds two entries, so the third put evicts latte");
        assertEquals(Optional.of("$4.75"), store.peek("latte"), "latte left the cache, so its pending value is saved");
        assertEquals(Optional.of("$5.00"), store.peek("mocha"), "mocha is still cached, so it waits");
    }

    @Test
    @DisplayName("under write-back, an entry pushed out of the last layer by a read still reaches the store")
    void readEvictionSavesPending() {
        MultiLevelCache<String, String> cache = cache(new WriteBack<>());
        cache.put("latte", "$4.75");
        cache.put("chai", "$3.95");

        cache.get("mocha");

        assertEquals(Optional.of("$4.75"), store.peek("latte"), "loading mocha evicted latte from L2");
    }

    @Test
    @DisplayName("flush saves every pending value, and a second flush saves nothing more")
    void flushTwice() {
        MultiLevelCache<String, String> cache = cache(new WriteBack<>());
        cache.put("latte", "$4.75");
        cache.put("mocha", "$5.25");

        cache.flush();
        cache.flush();

        assertEquals(Optional.of("$4.75"), store.peek("latte"));
        assertEquals(Optional.of("$5.25"), store.peek("mocha"));
        assertEquals(2, store.saves());
    }

    private MultiLevelCache<String, String> cache(WritePolicy<String, String> policy) {
        return new MultiLevelCache<>(List.of(l1, l2), store, policy);
    }
}
