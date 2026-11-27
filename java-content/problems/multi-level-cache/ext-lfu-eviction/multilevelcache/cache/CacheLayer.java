package multilevelcache.cache;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import multilevelcache.eviction.EvictionPolicy;

/** One layer of the cache, such as L1 or L2: a bounded map, safe to share, that asks its eviction policy what to drop. */
public final class CacheLayer<K, V> {
    private final String name;
    private final int capacity;
    private final EvictionPolicy<K> eviction;
    private final Map<K, V> entries = new HashMap<>();

    public CacheLayer(String name, int capacity, EvictionPolicy<K> eviction) {
        if (capacity < 1) {
            throw new IllegalArgumentException("A layer holds at least one entry, not " + capacity);
        }
        this.name = Objects.requireNonNull(name, "name");
        this.capacity = capacity;
        this.eviction = Objects.requireNonNull(eviction, "eviction");
    }

    public String name() {
        return name;
    }

    /** The value for the key, if this layer has it. A hit counts as a use for eviction. */
    public synchronized Optional<V> lookUp(K key) {
        V value = entries.get(key);
        if (value != null) {
            eviction.accessed(key);
        }
        return Optional.ofNullable(value);
    }

    /** Stores the value, evicting one entry first if the layer is full; returns the evicted entry, if any. */
    public synchronized Optional<Map.Entry<K, V>> store(K key, V value) {
        Objects.requireNonNull(value, "value");
        if (entries.containsKey(key)) {
            entries.put(key, value);
            eviction.accessed(key);
            return Optional.empty();
        }
        Optional<Map.Entry<K, V>> evicted = Optional.empty();
        if (entries.size() == capacity) {
            K victim = eviction.victim();
            evicted = Optional.of(Map.entry(victim, entries.remove(victim)));
        }
        entries.put(key, value);
        eviction.added(key);
        return evicted;
    }

    /** Whether the layer holds the key, without counting a use. */
    public synchronized boolean contains(K key) {
        return entries.containsKey(key);
    }

    public synchronized int size() {
        return entries.size();
    }
}
