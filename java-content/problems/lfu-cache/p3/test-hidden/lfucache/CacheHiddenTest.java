package lfucache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Cache with a pluggable policy, part 3, hidden cases")
class CacheHiddenTest {

    @Test
    @DisplayName("a policy that already tracks keys is refused, so two caches never share one")
    void aUsedPolicyIsRefused() {
        LfuPolicy<String> policy = new LfuPolicy<>();
        new Cache<String, Integer>(2, policy).put("ana", 1);

        assertThrows(IllegalArgumentException.class, () -> new Cache<String, Integer>(2, policy));
    }

    @Test
    @DisplayName("a policy that chooses a key the cache does not hold is caught")
    void aPolicyThatNamesAStrangerIsCaught() {
        Cache<String, Integer> cache = new Cache<>(1, new StrangerPolicy());
        cache.put("ana", 1);

        assertThrows(IllegalStateException.class, () -> cache.put("ben", 2));
        assertTrue(cache.containsKey("ana"));
        assertFalse(cache.containsKey("ben"));
    }

    @Test
    @DisplayName("a cache needs a policy and room for at least one key")
    void aCacheNeedsAPolicyAndRoom() {
        assertThrows(NullPointerException.class, () -> new Cache<String, Integer>(2, null));
        assertThrows(IllegalArgumentException.class, () -> new Cache<String, Integer>(0, new LruPolicy<>()));
    }

    @Test
    @DisplayName("both policies refuse a key twice, a use of an unknown key, and evicting when empty")
    void bothPoliciesKeepTheContract() {
        for (EvictionPolicy<String> policy : List.<EvictionPolicy<String>>of(new LfuPolicy<>(), new LruPolicy<>())) {
            String name = policy.getClass().getSimpleName();
            assertThrows(IllegalStateException.class, policy::evict, name);
            policy.keyAdded("ana");
            assertThrows(IllegalArgumentException.class, () -> policy.keyAdded("ana"), name);
            assertThrows(IllegalArgumentException.class, () -> policy.keyUsed("ben"), name);
            assertEquals(List.of("ana"), policy.evictionOrder(), name);
            assertEquals("ana", policy.evict(), name);
            assertEquals(List.of(), policy.evictionOrder(), name);
        }
    }

    @Test
    @DisplayName("with no key used twice, both policies evict keys in the order they arrived")
    void withoutRepeatsBothPoliciesAgree() {
        Cache<String, Integer> lfu = new Cache<>(3, new LfuPolicy<>());
        Cache<String, Integer> lru = new Cache<>(3, new LruPolicy<>());

        for (int i = 0; i < 10; i++) {
            lfu.put("k" + i, i);
            lru.put("k" + i, i);
            assertEquals(lru.evictionOrder(), lfu.evictionOrder());
        }

        assertEquals(List.of("k7", "k8", "k9"), lru.evictionOrder());
    }

    @Test
    @DisplayName("with LruPolicy, replacing a value makes the key the most recent")
    void replacingMakesTheKeyRecent() {
        Cache<String, Integer> cache = new Cache<>(2, new LruPolicy<>());
        cache.put("ana", 1);
        cache.put("ben", 2);
        cache.put("ana", 10);

        cache.put("cara", 3);

        assertFalse(cache.containsKey("ben"));
        assertEquals(10, cache.get("ana").orElseThrow());
    }

    @Test
    @DisplayName("a get that misses changes neither policy's order")
    void aMissChangesNoOrder() {
        for (EvictionPolicy<String> policy : List.<EvictionPolicy<String>>of(new LfuPolicy<>(), new LruPolicy<>())) {
            Cache<String, Integer> cache = new Cache<>(3, policy);
            cache.put("ana", 1);
            cache.put("ben", 2);
            List<String> before = cache.evictionOrder();

            cache.get("zed");

            assertEquals(before, cache.evictionOrder(), policy.getClass().getSimpleName());
        }
    }

    @Test
    @DisplayName("LruPolicy matches a slow, obviously correct model over two thousand random requests")
    void lruMatchesASimpleModel() {
        Random random = new Random(29);
        Cache<String, Integer> cache = new Cache<>(4, new LruPolicy<>());
        Map<String, Long> lastUse = new HashMap<>();
        long tick = 0;

        for (int i = 0; i < 2_000; i++) {
            String key = "k" + random.nextInt(10);
            if (random.nextBoolean()) {
                cache.get(key);
                if (lastUse.containsKey(key)) {
                    lastUse.put(key, ++tick);
                }
            } else {
                cache.put(key, i);
                if (!lastUse.containsKey(key) && lastUse.size() == 4) {
                    lastUse.remove(leastRecent(lastUse).get(0));
                }
                lastUse.put(key, ++tick);
            }
            assertEquals(leastRecent(lastUse), cache.evictionOrder(), "after request " + i);
        }
    }

    private static List<String> leastRecent(Map<String, Long> lastUse) {
        List<String> keys = new ArrayList<>(lastUse.keySet());
        keys.sort((a, b) -> Long.compare(lastUse.get(a), lastUse.get(b)));
        return keys;
    }

    /** A broken policy that always names a key no cache holds. */
    private static final class StrangerPolicy implements EvictionPolicy<String> {
        @Override
        public void keyAdded(String key) {
        }

        @Override
        public void keyUsed(String key) {
        }

        @Override
        public String evict() {
            return "stranger";
        }

        @Override
        public List<String> evictionOrder() {
            return List.of();
        }
    }
}
