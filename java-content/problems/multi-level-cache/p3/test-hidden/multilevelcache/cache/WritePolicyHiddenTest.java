package multilevelcache.cache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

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

@Timeout(10)
@DisplayName("MultiLevelCache writes, from part 2, hidden cases")
class WritePolicyHiddenTest {
    private final InMemoryStore<String, String> store = new InMemoryStore<>(Map.of("latte", "$4.50", "mocha", "$5.00"));
    private final CacheLayer<String, String> l1 = new CacheLayer<>("L1", 1, new LruEviction<>());
    private final CacheLayer<String, String> l2 = new CacheLayer<>("L2", 2, new LruEviction<>());

    @Test
    @DisplayName("put rejects a null key or value, and the constructor a null policy")
    void validation() {
        MultiLevelCache<String, String> cache = cache(new WriteThrough<>());

        assertThrows(NullPointerException.class, () -> cache.put(null, "$1.00"));
        assertThrows(NullPointerException.class, () -> cache.put("latte", null));
        assertThrows(NullPointerException.class, () -> new MultiLevelCache<>(List.of(l1, l2), store, null));
    }

    @Test
    @DisplayName("a key put twice under write-back is saved once, with its latest value")
    void latestValueSavedOnce() {
        MultiLevelCache<String, String> cache = cache(new WriteBack<>());

        cache.put("latte", "$4.75");
        cache.put("latte", "$4.95");
        cache.flush();

        assertEquals(Optional.of("$4.95"), store.peek("latte"));
        assertEquals(1, store.saves());
    }

    @Test
    @DisplayName("an eviction from L1 alone saves nothing under write-back: L2 still holds the entry")
    void l1EvictionSavesNothing() {
        MultiLevelCache<String, String> cache = cache(new WriteBack<>());

        cache.put("latte", "$4.75");
        cache.put("mocha", "$5.25");

        assertEquals(0, store.saves(), "latte left L1 but is still in L2");
    }

    @Test
    @DisplayName("an entry that was only read is never saved when it is evicted")
    void cleanEntryNotSaved() {
        MultiLevelCache<String, String> cache = cache(new WriteBack<>());
        cache.get("latte");
        cache.get("mocha");

        cache.put("chai", "$3.95");

        assertEquals(0, store.saves(), "latte was evicted from L2, but nobody had changed it");
    }

    @Test
    @DisplayName("WriteBack on its own saves a key's pending value once, when that key is evicted")
    void writeBackAlone() {
        WriteBack<String, String> policy = new WriteBack<>();
        policy.written("latte", "$4.75", store);

        policy.evicted("mocha", store);
        policy.evicted("latte", store);
        policy.evicted("latte", store);

        assertEquals(Optional.of("$4.75"), store.peek("latte"));
        assertEquals(1, store.saves());
    }

    private MultiLevelCache<String, String> cache(WritePolicy<String, String> policy) {
        return new MultiLevelCache<>(List.of(l1, l2), store, policy);
    }
}
