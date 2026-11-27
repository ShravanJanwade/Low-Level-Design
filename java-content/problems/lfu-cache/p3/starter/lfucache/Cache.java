package lfucache;

import java.util.List;
import java.util.Optional;

/**
 * A cache with a fixed capacity. It stores the values, and its EvictionPolicy decides which key goes when a new key
 * needs room, so the same cache can evict by frequency or by recency. Not safe to share between threads.
 */
public final class Cache<K, V> {

    /** A cache with its own fresh policy: a policy that already tracks keys belongs to another cache. */
    public Cache(int capacity, EvictionPolicy<K> policy) {
        throw new UnsupportedOperationException("Part 3: keep the capacity and the policy, refusing bad ones");
    }

    /** The key's value, counting this as a use; empty for a key the cache does not hold. */
    public Optional<V> get(K key) {
        throw new UnsupportedOperationException("Part 3: return the value, and tell the policy about the use");
    }

    /** Stores the value. A new key in a full cache first evicts the key the policy chooses; an existing key is a use. */
    public void put(K key, V value) {
        throw new UnsupportedOperationException("Part 3: store the value, asking the policy what to evict when full");
    }

    /** Whether the cache holds the key. Asking is not a use. */
    public boolean containsKey(K key) {
        throw new UnsupportedOperationException("Part 3: say whether the key is stored");
    }

    public int size() {
        throw new UnsupportedOperationException("Part 3: count the stored keys");
    }

    /** Every key, in the order the policy would evict them. A snapshot; reading it is not a use. */
    public List<K> evictionOrder() {
        throw new UnsupportedOperationException("Part 3: ask the policy");
    }
}
