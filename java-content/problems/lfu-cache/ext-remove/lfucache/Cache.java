package lfucache;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/**
 * A cache with a fixed capacity. It stores the values, and its EvictionPolicy decides which key goes when a new key
 * needs room, so the same cache can evict by frequency or by recency. Not safe to share between threads.
 */
public final class Cache<K, V> {
    private final int capacity;
    private final EvictionPolicy<K> policy;
    private final Map<K, V> values = new HashMap<>();

    /** A cache with its own fresh policy: a policy that already tracks keys belongs to another cache. */
    public Cache(int capacity, EvictionPolicy<K> policy) {
        if (capacity < 1) {
            throw new IllegalArgumentException("A cache needs room for at least one key: " + capacity);
        }
        this.policy = Objects.requireNonNull(policy, "policy");
        if (!policy.evictionOrder().isEmpty()) {
            throw new IllegalArgumentException("The policy already tracks keys, so it belongs to another cache");
        }
        this.capacity = capacity;
    }

    /** The key's value, counting this as a use; empty for a key the cache does not hold. */
    public Optional<V> get(K key) {
        V value = values.get(Objects.requireNonNull(key, "key"));
        if (value == null) {
            return Optional.empty();
        }
        policy.keyUsed(key);
        return Optional.of(value);
    }

    /** Stores the value. A new key in a full cache first evicts the key the policy chooses; an existing key is a use. */
    public void put(K key, V value) {
        Objects.requireNonNull(key, "key");
        Objects.requireNonNull(value, "value");
        if (values.containsKey(key)) {
            values.put(key, value);
            policy.keyUsed(key);
            return;
        }
        if (values.size() == capacity) {
            K victim = policy.evict();
            if (values.remove(victim) == null) {
                throw new IllegalStateException("The policy chose a key the cache does not hold: " + victim);
            }
        }
        values.put(key, value);
        policy.keyAdded(key);
    }

    /** Removes the key and tells the policy; returns the value, or empty for a key the cache does not hold. */
    public Optional<V> remove(K key) {
        V value = values.remove(Objects.requireNonNull(key, "key"));
        if (value == null) {
            return Optional.empty();
        }
        policy.keyRemoved(key);
        return Optional.of(value);
    }

    /** Whether the cache holds the key. Asking is not a use. */
    public boolean containsKey(K key) {
        return values.containsKey(Objects.requireNonNull(key, "key"));
    }

    public int size() {
        return values.size();
    }

    /** Every key, in the order the policy would evict them. A snapshot; reading it is not a use. */
    public List<K> evictionOrder() {
        return policy.evictionOrder();
    }
}
