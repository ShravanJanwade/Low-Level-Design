package multilevelcache.cache;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.LongAdder;
import multilevelcache.store.BackingStore;
import multilevelcache.write.WritePolicy;

/** A thread-safe cache of several layers over a backing store, counting how each read was served. */
public final class MultiLevelCache<K, V> {
    private final List<CacheLayer<K, V>> layers;
    private final BackingStore<K, V> store;
    private final WritePolicy<K, V> writePolicy;
    private final Map<K, Object> keyLocks = new ConcurrentHashMap<>(); // one lock for each key ever used
    private final LongAdder requests = new LongAdder();
    private final List<LongAdder> hits; // one counter per layer, in layer order
    private final LongAdder storeLoads = new LongAdder();

    public MultiLevelCache(List<CacheLayer<K, V>> layers, BackingStore<K, V> store, WritePolicy<K, V> writePolicy) {
        this.layers = List.copyOf(Objects.requireNonNull(layers, "layers"));
        if (this.layers.isEmpty()) {
            throw new IllegalArgumentException("A cache needs at least one layer");
        }
        this.store = Objects.requireNonNull(store, "store");
        this.writePolicy = Objects.requireNonNull(writePolicy, "writePolicy");
        this.hits = this.layers.stream().map(layer -> new LongAdder()).toList();
    }

    /** Asks each layer in turn, then the store. A value found lower down is copied into every faster layer. */
    public Optional<V> get(K key) {
        Objects.requireNonNull(key, "key");
        requests.increment();
        synchronized (lockFor(key)) { // one thread per key: a miss loads once, and no write slips in between
            for (int i = 0; i < layers.size(); i++) {
                Optional<V> hit = layers.get(i).lookUp(key);
                if (hit.isPresent()) {
                    hits.get(i).increment();
                    fillAbove(i, key, hit.get());
                    return hit;
                }
            }
            storeLoads.increment();
            Optional<V> loaded = store.load(key); // only callers of this same key wait for the store
            loaded.ifPresent(value -> fillAbove(layers.size(), key, value));
            return loaded;
        }
    }

    /** Writes the value to every layer, then lets the write policy decide when the store gets it. */
    public void put(K key, V value) {
        Objects.requireNonNull(key, "key");
        Objects.requireNonNull(value, "value");
        synchronized (lockFor(key)) {
            for (CacheLayer<K, V> layer : layers) {
                keep(layer, key, value);
            }
            writePolicy.written(key, value, store);
        }
    }

    /** Saves every write the policy is still holding back. */
    public void flush() {
        writePolicy.flush(store);
    }

    /** A snapshot of the counters. Reads still in progress may be counted as requests but not yet as hits. */
    public CacheStats stats() {
        Map<String, Long> byLayer = new LinkedHashMap<>();
        for (int i = 0; i < layers.size(); i++) {
            byLayer.put(layers.get(i).name(), hits.get(i).sum());
        }
        return new CacheStats(requests.sum(), byLayer, storeLoads.sum());
    }

    private Object lockFor(K key) {
        return keyLocks.computeIfAbsent(key, unused -> new Object());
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
