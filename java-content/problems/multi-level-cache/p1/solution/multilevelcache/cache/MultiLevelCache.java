package multilevelcache.cache;

import java.util.List;
import java.util.Objects;
import java.util.Optional;
import multilevelcache.store.BackingStore;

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
