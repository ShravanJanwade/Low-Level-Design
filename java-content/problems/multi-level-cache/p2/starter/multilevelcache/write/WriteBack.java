package multilevelcache.write;

import multilevelcache.store.BackingStore;

/** Holds writes back, and saves each one only when the cache drops it or is flushed. */
public final class WriteBack<K, V> implements WritePolicy<K, V> {
    @Override
    public void written(K key, V value, BackingStore<K, V> store) {
        throw new UnsupportedOperationException("Part 2: remember the latest value as pending; do not save yet");
    }

    @Override
    public void evicted(K key, BackingStore<K, V> store) {
        throw new UnsupportedOperationException("Part 2: save the key's pending value, if it has one");
    }

    @Override
    public void flush(BackingStore<K, V> store) {
        throw new UnsupportedOperationException("Part 2: save every pending value, oldest first, then forget them");
    }
}
