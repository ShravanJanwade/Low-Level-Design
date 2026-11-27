package multilevelcache.write;

import multilevelcache.store.BackingStore;

/** Saves every write to the store at once, so the store is never behind the cache. */
public final class WriteThrough<K, V> implements WritePolicy<K, V> {
    @Override
    public void written(K key, V value, BackingStore<K, V> store) {
        store.save(key, value);
    }

    @Override
    public void evicted(K key, BackingStore<K, V> store) {
        // already saved when it was written
    }

    @Override
    public void flush(BackingStore<K, V> store) {
        // nothing is ever held back
    }
}
