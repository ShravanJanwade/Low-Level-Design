package lfucache;

import java.util.Optional;

/**
 * A cache with a fixed capacity that evicts the key used least often. It stores the values, and its LfuPolicy keeps
 * the use counts and chooses which key goes, so get and put are both O(1).
 */
public final class LfuCache<K, V> {

    public LfuCache(int capacity) {
        throw new UnsupportedOperationException("Part 1: keep the capacity, and refuse one below 1");
    }

    /** The key's value, counting this as a use; empty for a key the cache does not hold. */
    public Optional<V> get(K key) {
        throw new UnsupportedOperationException("Part 1: return the value, and tell the policy about the use");
    }

    /** Stores the value. A new key in a full cache first evicts a key used least often; an existing key is a use. */
    public void put(K key, V value) {
        throw new UnsupportedOperationException("Part 1: store the value, evicting first if a new key finds the cache full");
    }

    /** Whether the cache holds the key. Asking is not a use. */
    public boolean containsKey(K key) {
        throw new UnsupportedOperationException("Part 1: say whether the key is stored");
    }

    /** How many times the key was used since it was stored; 0 for a key the cache does not hold. Not a use. */
    public int frequency(K key) {
        throw new UnsupportedOperationException("Part 1: ask the policy");
    }

    public int size() {
        throw new UnsupportedOperationException("Part 1: count the stored keys");
    }
}
