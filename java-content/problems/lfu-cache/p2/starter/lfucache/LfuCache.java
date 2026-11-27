package lfucache;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/**
 * A cache with a fixed capacity that evicts the key used least often. It stores the values, and its LfuPolicy keeps
 * the use counts and chooses which key goes, so get and put are both O(1).
 */
public final class LfuCache<K, V> {
    private final int capacity;
    private final Map<K, V> values = new HashMap<>();
    private final LfuPolicy<K> policy = new LfuPolicy<>();

    public LfuCache(int capacity) {
        if (capacity < 1) {
            throw new IllegalArgumentException("A cache needs room for at least one key: " + capacity);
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

    /** Stores the value. A new key in a full cache first evicts a key used least often; an existing key is a use. */
    public void put(K key, V value) {
        Objects.requireNonNull(key, "key");
        Objects.requireNonNull(value, "value");
        if (values.containsKey(key)) {
            values.put(key, value);
            policy.keyUsed(key);
            return;
        }
        if (values.size() == capacity) {
            values.remove(policy.evict());
        }
        values.put(key, value);
        policy.keyAdded(key);
    }

    /** Whether the cache holds the key. Asking is not a use. */
    public boolean containsKey(K key) {
        return values.containsKey(Objects.requireNonNull(key, "key"));
    }

    /** How many times the key was used since it was stored; 0 for a key the cache does not hold. Not a use. */
    public int frequency(K key) {
        return policy.frequency(key);
    }

    public int size() {
        return values.size();
    }

    /** Part 2: every key, in the order the cache would evict them. A snapshot; reading it is not a use. */
    public List<K> evictionOrder() {
        throw new UnsupportedOperationException("Part 2: ask the policy");
    }
}
