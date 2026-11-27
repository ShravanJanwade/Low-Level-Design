package lfucache;

import java.util.List;
import java.util.Optional;

/**
 * The cache from parts 1 and 2, now a Cache with an LfuPolicy: it evicts the key used least often, and among those,
 * the one used least recently. Callers keep the same methods, and the policy still answers frequency.
 */
public final class LfuCache<K, V> {
    private final LfuPolicy<K> policy = new LfuPolicy<>();
    private final Cache<K, V> cache;

    public LfuCache(int capacity) {
        this.cache = new Cache<>(capacity, policy);
    }

    /** The key's value, counting this as a use; empty for a key the cache does not hold. */
    public Optional<V> get(K key) {
        return cache.get(key);
    }

    /** Stores the value. A new key in a full cache first evicts a key used least often; an existing key is a use. */
    public void put(K key, V value) {
        cache.put(key, value);
    }

    /** Whether the cache holds the key. Asking is not a use. */
    public boolean containsKey(K key) {
        return cache.containsKey(key);
    }

    /** How many times the key was used since it was stored; 0 for a key the cache does not hold. Not a use. */
    public int frequency(K key) {
        return policy.frequency(key);
    }

    public int size() {
        return cache.size();
    }

    /** Every key, in the order the cache would evict them. A snapshot; reading it is not a use. */
    public List<K> evictionOrder() {
        return cache.evictionOrder();
    }
}
