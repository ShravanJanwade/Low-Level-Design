package lrucache;

import java.util.List;
import java.util.Optional;

/**
 * A cache that holds at most {@code capacity} entries and, when it is full, evicts the entry used
 * least recently. Part 1: make get and put run in O(1) time, with your own doubly linked list.
 */
public final class LruCache<K, V> {

    /** Creates an empty cache that holds at most {@code capacity} entries. */
    public LruCache(int capacity) {
        throw new UnsupportedOperationException(
                "Part 1: reject a capacity below 1, then set up an empty cache");
    }

    /** Returns the value for {@code key} and marks it most recently used, or empty if absent. */
    public Optional<V> get(K key) {
        throw new UnsupportedOperationException(
                "Part 1: find the key's node in O(1) and move it to the front");
    }

    /** Stores {@code value} under {@code key} as the most recently used entry, evicting if full. */
    public void put(K key, V value) {
        throw new UnsupportedOperationException(
                "Part 1: replace an existing value, or make room and add a new entry");
    }

    /** The number of entries in the cache. */
    public int size() {
        throw new UnsupportedOperationException("Part 1: return how many entries the cache holds");
    }

    /** The keys from most to least recently used, in a list callers cannot change. */
    public List<K> keys() {
        throw new UnsupportedOperationException(
                "Part 1: list the keys from most to least recently used");
    }
}
