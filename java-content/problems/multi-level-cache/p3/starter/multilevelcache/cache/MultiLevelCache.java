package multilevelcache.cache;

import java.util.List;
import java.util.Objects;
import java.util.Optional;
import multilevelcache.store.BackingStore;
import multilevelcache.write.WritePolicy;

/** A cache of several layers over a backing store: reads pass down the chain, and a write policy times the saves. */
public final class MultiLevelCache<K, V> {
    private final List<CacheLayer<K, V>> layers;
    private final BackingStore<K, V> store;
    private final WritePolicy<K, V> writePolicy;

    public MultiLevelCache(List<CacheLayer<K, V>> layers, BackingStore<K, V> store, WritePolicy<K, V> writePolicy) {
        this.layers = List.copyOf(Objects.requireNonNull(layers, "layers"));
        if (this.layers.isEmpty()) {
            throw new IllegalArgumentException("A cache needs at least one layer");
        }
        this.store = Objects.requireNonNull(store, "store");
        this.writePolicy = Objects.requireNonNull(writePolicy, "writePolicy");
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

    /** Writes the value to every layer, then lets the write policy decide when the store gets it. */
    public void put(K key, V value) {
        Objects.requireNonNull(key, "key");
        Objects.requireNonNull(value, "value");
        for (CacheLayer<K, V> layer : layers) {
            keep(layer, key, value);
        }
        writePolicy.written(key, value, store);
    }

    /** Saves every write the policy is still holding back. */
    public void flush() {
        writePolicy.flush(store);
    }

    /** Part 3: how the cache has served its reads so far. */
    public CacheStats stats() {
        throw new UnsupportedOperationException(
                "Part 3: count requests, hits at each layer and store loads, and return them as CacheStats");
    }

    /** Copies the value into every layer faster than the one that answered. */
    private void fillAbove(int answered, K key, V value) {
        for (int i = 0; i < answered; i++) {
            keep(layers.get(i), key, value);
        }
    }

    /** Stores into one layer. When the last layer evicts an entry, the write policy hears about it. */
    private void keep(CacheLayer<K, V> layer, K key, V value) {
        layer.store(key, value).ifPresent(evicted -> {
            if (layer == layers.get(layers.size() - 1)) {
                writePolicy.evicted(evicted.getKey(), store);
            }
        });
    }
}
