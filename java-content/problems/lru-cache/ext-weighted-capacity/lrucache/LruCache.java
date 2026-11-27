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
 * A thread-safe cache whose entries together weigh at most {@code maxWeight}; it evicts the least
 * recently used entries until a new one fits. A cache sized by count gives every entry a weight of
 * 1. A HashMap finds each key's node and a doubly linked list keeps the nodes in recency order.
 */
public final class LruCache<K, V> {
    private final long maxWeight;
    private final Weigher<? super K, ? super V> weigher;
    private final Clock clock;
    private final EvictionListener<? super K, ? super V> listener;
    private final ReentrantLock lock = new ReentrantLock();
    private final Map<K, Node<K, V>> index = new HashMap<>(); // guarded by lock
    private final RecencyList<K, V> recency = new RecencyList<>(); // guarded by lock
    private long totalWeight; // guarded by lock

    /** Creates an empty cache on the system clock whose evictions nobody hears about. */
    public LruCache(int capacity) {
        this(capacity, Clock.systemUTC());
    }

    /** Creates an empty cache that reads the time from {@code clock}. */
    public LruCache(int capacity, Clock clock) {
        this(capacity, clock, (key, value, cause) -> {});
    }

    /** Creates an empty cache of at most {@code capacity} entries, each with a weight of 1. */
    public LruCache(int capacity, Clock clock, EvictionListener<? super K, ? super V> listener) {
        this(capacity, (key, value) -> 1, clock, listener);
    }

    /** Creates an empty cache whose entries' weights add up to at most {@code maxWeight}. */
    public LruCache(
            long maxWeight,
            Weigher<? super K, ? super V> weigher,
            Clock clock,
            EvictionListener<? super K, ? super V> listener) {
        if (maxWeight < 1) {
            throw new IllegalArgumentException(
                    "maxWeight must be at least 1, but was " + maxWeight);
        }
        this.maxWeight = maxWeight;
        this.weigher = Objects.requireNonNull(weigher, "weigher");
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
                return Optional.empty();
            }
            recency.moveToFront(node);
            return Optional.of(node.value);
        });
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

    /** The total weight of the entries the cache holds. */
    public long weight() {
        return withLock(evicted -> totalWeight);
    }

    /** The keys, most recently used first, expired ones included, in an unmodifiable list. */
    public List<K> keys() {
        return withLock(evicted -> recency.keys());
    }

    private void store(K key, V value, Instant now, Instant expiresAt) {
        Objects.requireNonNull(key, "key");
        Objects.requireNonNull(value, "value");
        int weight = weigher.weigh(key, value); // outside code, so it runs before the lock is taken
        if (weight < 0 || weight > maxWeight) {
            throw new IllegalArgumentException(
                    "an entry weighing " + weight + " can never fit in a cache of " + maxWeight);
        }
        withLock(evicted -> write(key, value, weight, now, expiresAt, evicted));
    }

    /** Writes the entry, evicting from the tail until the total fits. The caller holds the lock. */
    private Node<K, V> write(
            K key,
            V value,
            int weight,
            Instant now,
            Instant expiresAt,
            List<Eviction<K, V>> evicted) {
        Node<K, V> node = liveNode(key, now, evicted);
        if (node != null) {
            recency.moveToFront(node);
        } else {
            node = new Node<>(key, value, expiresAt);
            index.put(key, node);
            recency.addFirst(node);
        }
        totalWeight += weight - node.weight;
        node.value = value;
        node.weight = weight;
        node.expiresAt = expiresAt;
        while (totalWeight > maxWeight) {
            Node<K, V> eldest = recency.last();
            evict(eldest, eldest.isExpiredAt(now) ? EXPIRED : CAPACITY, evicted);
        }
        return node;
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
        totalWeight -= node.weight;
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
