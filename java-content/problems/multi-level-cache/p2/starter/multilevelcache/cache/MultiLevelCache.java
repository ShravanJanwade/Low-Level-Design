package multilevelcache.cache;

import java.util.List;
import java.util.Objects;
import java.util.Optional;
import multilevelcache.store.BackingStore;
import multilevelcache.write.WritePolicy;

/** A cache of several layers over a backing store: a read passes down the chain, fastest layer first. */
public final class MultiLevelCache<K, V> {
    private final List<CacheLayer<K, V>> layers;
    private final BackingStore<K, V> store;

    public MultiLevelCache(List<CacheLayer<K, V>> layers, BackingStore<K, V> store) {
        this.layers = List.copyOf(Objects.requireNonNull(layers, "layers"));
        if (this.layers.isEmpty()) {
            throw new IllegalArgumentException("A cache needs at least one layer");
        }
        this.store = Objects.requireNonNull(store, "store");
    }

    /** Part 2: a cache whose writes reach the store when the write policy says. It replaces the constructor above. */
    public MultiLevelCache(List<CacheLayer<K, V>> layers, BackingStore<K, V> store, WritePolicy<K, V> writePolicy) {
        throw new UnsupportedOperationException("Part 2: keep the layers, the store and the write policy");
    }

    /** Part 2: writes the value to every layer, then lets the write policy decide when the store gets it. */
    public void put(K key, V value) {
        throw new UnsupportedOperationException(
                "Part 2: store the value in every layer, then call writePolicy.written(key, value, store)");
    }

    /** Part 2: saves every write the policy is still holding back. */
    public void flush() {
        throw new UnsupportedOperationException("Part 2: ask the write policy to flush to the store");
    }

    /** Asks each layer in turn, then the store. A value found lower down is copied into every faster layer. */
    public Optional<V> get(K key) {
        Objects.requireNonNull(key, "key");
        for (int i = 0; i < layers.size(); i++) {
            Optional<V> hit = layers.get(i).lookUp(key);
            if (hit.isPresent()) {
                fillAbove(i, key, hit.get());
                return hit;
            }
        }
        Optional<V> loaded = store.load(key);
        loaded.ifPresent(value -> fillAbove(layers.size(), key, value));
        return loaded;
    }

    /** Copies the value into every layer faster than the one that answered. */
    private void fillAbove(int answered, K key, V value) {
        for (int i = 0; i < answered; i++) {
            layers.get(i).store(key, value);
        }
    }
}
