package multilevelcache.cache;

import java.util.List;
import java.util.Optional;
import multilevelcache.store.BackingStore;

/** A cache of several layers over a backing store: a read passes down the chain, fastest layer first. */
public final class MultiLevelCache<K, V> {

    public MultiLevelCache(List<CacheLayer<K, V>> layers, BackingStore<K, V> store) {
        throw new UnsupportedOperationException("Part 1: keep the layers, fastest first, and the store");
    }

    /** Asks each layer in turn, then the store. A value found lower down is copied into every faster layer. */
    public Optional<V> get(K key) {
        throw new UnsupportedOperationException(
                "Part 1: ask each layer in order, then the store, and fill the faster layers on the way back");
    }
}
