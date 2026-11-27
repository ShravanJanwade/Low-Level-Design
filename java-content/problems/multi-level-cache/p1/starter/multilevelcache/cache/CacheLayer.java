package multilevelcache.cache;

import java.util.Map;
import java.util.Optional;
import multilevelcache.eviction.EvictionPolicy;

/** One layer of the cache, such as L1 or L2: a bounded map that asks its eviction policy what to drop when full. */
public final class CacheLayer<K, V> {

    public CacheLayer(String name, int capacity, EvictionPolicy<K> eviction) {
        throw new UnsupportedOperationException("Part 1: keep the name, the capacity, the policy and a map of entries");
    }

    public String name() {
        throw new UnsupportedOperationException("Part 1: return the layer's name");
    }

    /** The value for the key, if this layer has it. A hit counts as a use for eviction. */
    public Optional<V> lookUp(K key) {
        throw new UnsupportedOperationException("Part 1: return the value, and tell the policy the key was used");
    }

    /** Stores the value, evicting one entry first if the layer is full; returns the evicted entry, if any. */
    public Optional<Map.Entry<K, V>> store(K key, V value) {
        throw new UnsupportedOperationException(
                "Part 1: replace an existing value, or ask the policy for a victim when full, then add");
    }

    /** Whether the layer holds the key, without counting a use. */
    public boolean contains(K key) {
        throw new UnsupportedOperationException("Part 1: say whether the key is in this layer");
    }

    public int size() {
        throw new UnsupportedOperationException("Part 1: count the entries in this layer");
    }
}
