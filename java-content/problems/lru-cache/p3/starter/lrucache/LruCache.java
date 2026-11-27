package lrucache;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

/**
 * A cache that holds at most {@code capacity} entries and, when full, evicts the least recently
 * used one. A HashMap finds each key's node and a doubly linked list keeps the nodes in recency
 * order, so get and put run in O(1) time. An entry may carry a time to live.
 */
public final class LruCache<K, V> {
    private final int capacity;
    private final Clock clock;
    private final Map<K, Node<K, V>> index = new HashMap<>();
    private final RecencyList<K, V> recency = new RecencyList<>();

    /** Creates an empty cache that holds at most {@code capacity} entries, on the system clock. */
    public LruCache(int capacity) {
        this(capacity, Clock.systemUTC());
    }

    /** Creates an empty cache that reads the time from {@code clock}. */
    public LruCache(int capacity, Clock clock) {
        if (capacity < 1) {
            throw new IllegalArgumentException("capacity must be at least 1, but was " + capacity);
        }
        this.capacity = capacity;
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Creates an empty cache that tells {@code listener} about every entry it evicts. */
    public LruCache(int capacity, Clock clock, EvictionListener<? super K, ? super V> listener) {
        throw new UnsupportedOperationException(
                "Part 3: keep the listener, and call it after the cache has released its lock");
    }

    /** Returns the value for {@code key}, now most recently used; empty if absent or expired. */
    public Optional<V> get(K key) {
        Objects.requireNonNull(key, "key");
        Node<K, V> node = liveNode(key, clock.instant());
        if (node == null) {
            return Optional.empty();
        }
        recency.moveToFront(node);
        return Optional.of(node.value);
    }

    /** Stores an entry that never expires, as the most recently used, evicting if full. */
    public void put(K key, V value) {
        store(key, value, clock.instant(), Node.NEVER);
    }

    /** Stores an entry that expires after {@code timeToLive}, as the most recently used. */
    public void put(K key, V value, Duration timeToLive) {
        Objects.requireNonNull(timeToLive, "timeToLive");
        if (timeToLive.isZero() || timeToLive.isNegative()) {
            throw new IllegalArgumentException(
                    "timeToLive must be positive, but was " + timeToLive);
        }
        Instant now = clock.instant();
        store(key, value, now, now.plus(timeToLive));
    }

    /** Removes every expired entry now and returns how many it removed. It is O(n), unlike get. */
    public int purgeExpired() {
        Instant now = clock.instant();
        int purged = 0;
        for (Node<K, V> node : recency.nodes()) {
            if (node.isExpiredAt(now)) {
                discard(node);
                purged++;
            }
        }
        return purged;
    }

    /** How many entries the cache holds, counting expired ones nothing has removed yet. */
    public int size() {
        return index.size();
    }

    /** The keys, most recently used first, expired ones included, in an unmodifiable list. */
    public List<K> keys() {
        return recency.keys();
    }

    private void store(K key, V value, Instant now, Instant expiresAt) {
        Objects.requireNonNull(key, "key");
        Objects.requireNonNull(value, "value");
        Node<K, V> node = liveNode(key, now);
        if (node != null) {
            node.value = value;
            node.expiresAt = expiresAt;
            recency.moveToFront(node);
            return;
        }
        if (index.size() == capacity) {
            discard(recency.last());
        }
        Node<K, V> fresh = new Node<>(key, value, expiresAt);
        index.put(key, fresh);
        recency.addFirst(fresh);
    }

    /** The key's node if it is present and live. An expired node is removed on the way: lazily. */
    private Node<K, V> liveNode(K key, Instant now) {
        Node<K, V> node = index.get(key);
        if (node != null && node.isExpiredAt(now)) {
            discard(node);
            return null;
        }
        return node;
    }

    /** Removes a node from the map and the list together, so the two never disagree. */
    private void discard(Node<K, V> node) {
        index.remove(node.key);
        recency.unlink(node);
    }
}
