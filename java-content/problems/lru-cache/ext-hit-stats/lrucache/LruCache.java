package lrucache;

import static lrucache.EvictionCause.CAPACITY;
import static lrucache.EvictionCause.EXPIRED;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.locks.ReentrantLock;
import java.util.function.Function;

/**
 * A thread-safe cache of at most {@code capacity} entries that evicts the least recently used one
 * when full. A HashMap finds each key's node and a doubly linked list keeps the nodes in recency
 * order; one lock guards both, so they always change together.
 */
public final class LruCache<K, V> {
    private final int capacity;
    private final Clock clock;
    private final EvictionListener<? super K, ? super V> listener;
    private final ReentrantLock lock = new ReentrantLock();
    private final Map<K, Node<K, V>> index = new HashMap<>(); // guarded by lock
    private final RecencyList<K, V> recency = new RecencyList<>(); // guarded by lock
    private long hits; // guarded by lock
    private long misses; // guarded by lock
    private long evictions; // guarded by lock

    /** Creates an empty cache on the system clock whose evictions nobody hears about. */
    public LruCache(int capacity) {
        this(capacity, Clock.systemUTC());
    }

    /** Creates an empty cache that reads the time from {@code clock}. */
    public LruCache(int capacity, Clock clock) {
        this(capacity, clock, (key, value, cause) -> {});
    }

    /** Creates an empty cache that tells {@code listener} about every entry it evicts. */
    public LruCache(int capacity, Clock clock, EvictionListener<? super K, ? super V> listener) {
        if (capacity < 1) {
            throw new IllegalArgumentException("capacity must be at least 1, but was " + capacity);
        }
        this.capacity = capacity;
        this.clock = Objects.requireNonNull(clock, "clock");
        this.listener = Objects.requireNonNull(listener, "listener");
    }

    /** Returns the value for {@code key}, now most recently used; empty if absent or expired. */
    public Optional<V> get(K key) {
        Objects.requireNonNull(key, "key");
        Instant now = clock.instant();
        return withLock(evicted -> {
            Node<K, V> node = liveNode(key, now, evicted);
            if (node == null) {
                misses++;
                return Optional.empty();
            }
            hits++;
            recency.moveToFront(node);
            return Optional.of(node.value);
        });
    }

    /** A snapshot of the counters, read under the lock so the three numbers agree. */
    public CacheStats stats() {
        return withLock(evicted -> new CacheStats(hits, misses, evictions));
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
        return withLock(evicted -> {
            for (Node<K, V> node : recency.nodes()) {
                if (node.isExpiredAt(now)) {
                    evict(node, EXPIRED, evicted);
                }
            }
            return evicted.size();
        });
    }

    /** How many entries the cache holds, counting expired ones nothing has removed yet. */
    public int size() {
        return withLock(evicted -> index.size());
    }

    /** The keys, most recently used first, expired ones included, in an unmodifiable list. */
    public List<K> keys() {
        return withLock(evicted -> recency.keys());
    }

    private void store(K key, V value, Instant now, Instant expiresAt) {
        Objects.requireNonNull(key, "key");
        Objects.requireNonNull(value, "value");
        withLock(evicted -> write(key, value, now, expiresAt, evicted));
    }

    /** Writes the entry and returns the node that now holds it. The caller holds the lock. */
    private Node<K, V> write(
            K key, V value, Instant now, Instant expiresAt, List<Eviction<K, V>> evicted) {
        Node<K, V> node = liveNode(key, now, evicted);
        if (node != null) {
            node.value = value;
            node.expiresAt = expiresAt;
            recency.moveToFront(node);
            return node;
        }
        if (index.size() == capacity) {
            Node<K, V> eldest = recency.last();
            evict(eldest, eldest.isExpiredAt(now) ? EXPIRED : CAPACITY, evicted);
        }
        Node<K, V> fresh = new Node<>(key, value, expiresAt);
        index.put(key, fresh);
        recency.addFirst(fresh);
        return fresh;
    }

    /** The key's node if it is present and live; an expired node is evicted on the way. */
    private Node<K, V> liveNode(K key, Instant now, List<Eviction<K, V>> evicted) {
        Node<K, V> node = index.get(key);
        if (node != null && node.isExpiredAt(now)) {
            evict(node, EXPIRED, evicted);
            return null;
        }
        return node;
    }

    /** Drops a node from the map and the list together and records why it left. */
    private void evict(Node<K, V> node, EvictionCause cause, List<Eviction<K, V>> evicted) {
        index.remove(node.key);
        recency.unlink(node);
        evictions++;
        evicted.add(new Eviction<>(node.key, node.value, cause));
    }

    /** Runs an operation holding the lock, then reports its evictions once the lock is free. */
    private <T> T withLock(Function<List<Eviction<K, V>>, T> operation) {
        List<Eviction<K, V>> evicted = new ArrayList<>();
        T result;
        lock.lock();
        try {
            result = operation.apply(evicted);
        } finally {
            lock.unlock();
        }
        for (Eviction<K, V> eviction : evicted) {
            listener.onEviction(eviction.key(), eviction.value(), eviction.cause());
        }
        return result;
    }

    /** An entry one operation evicted, held until the listener can hear about it. */
    private record Eviction<K, V>(K key, V value, EvictionCause cause) {}
}
