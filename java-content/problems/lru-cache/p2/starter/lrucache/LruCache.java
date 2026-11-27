package lrucache;

import java.time.Clock;
import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/**
 * A cache that holds at most {@code capacity} entries and, when full, evicts the least recently
 * used one. A HashMap finds each key's node and a doubly linked list keeps the nodes in recency
 * order, so get and put both run in O(1) time.
 */
public final class LruCache<K, V> {
    private final int capacity;
    private final Map<K, Node<K, V>> index = new HashMap<>();
    private final RecencyList<K, V> recency = new RecencyList<>();

    /** Creates an empty cache that holds at most {@code capacity} entries. */
    public LruCache(int capacity) {
        if (capacity < 1) {
            throw new IllegalArgumentException("capacity must be at least 1, but was " + capacity);
        }
        this.capacity = capacity;
    }

    /** Creates an empty cache that reads the time from {@code clock}. */
    public LruCache(int capacity, Clock clock) {
        throw new UnsupportedOperationException(
                "Part 2: keep the clock, and give the one-argument constructor the system clock");
    }

    /** Returns the value for {@code key} and marks it most recently used, or empty if absent. */
    public Optional<V> get(K key) {
        Objects.requireNonNull(key, "key");
        Node<K, V> node = index.get(key);
        if (node == null) {
            return Optional.empty();
        }
        recency.moveToFront(node);
        return Optional.of(node.value);
    }

    /** Stores {@code value} under {@code key} as the most recently used entry, evicting if full. */
    public void put(K key, V value) {
        Objects.requireNonNull(key, "key");
        Objects.requireNonNull(value, "value");
        Node<K, V> node = index.get(key);
        if (node != null) {
            node.value = value;
            recency.moveToFront(node);
            return;
        }
        if (index.size() == capacity) {
            discard(recency.last());
        }
        Node<K, V> fresh = new Node<>(key, value);
        index.put(key, fresh);
        recency.addFirst(fresh);
    }

    /** Stores an entry that expires after {@code timeToLive}, as the most recently used. */
    public void put(K key, V value, Duration timeToLive) {
        throw new UnsupportedOperationException(
                "Part 2: store the entry with an expiry time of now plus timeToLive");
    }

    /** Removes every expired entry now and returns how many it removed. */
    public int purgeExpired() {
        throw new UnsupportedOperationException(
                "Part 2: walk the entries and remove the ones whose time to live has run out");
    }

    /** The number of entries in the cache. */
    public int size() {
        return index.size();
    }

    /** The keys from most to least recently used, in a list callers cannot change. */
    public List<K> keys() {
        return recency.keys();
    }

    /** Removes a node from the map and the list together, so the two never disagree. */
    private void discard(Node<K, V> node) {
        index.remove(node.key);
        recency.unlink(node);
    }
}
