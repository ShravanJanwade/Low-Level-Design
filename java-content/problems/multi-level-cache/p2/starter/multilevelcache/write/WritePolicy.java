package multilevelcache.write;

import multilevelcache.store.BackingStore;

/** When a write reaches the backing store: at once, or later. The cache has already written it to every layer. */
public interface WritePolicy<K, V> {
    /** A value was just written to every layer. */
    void written(K key, V value, BackingStore<K, V> store);

    /** The last layer, the cache's final copy, just evicted this key. */
    void evicted(K key, BackingStore<K, V> store);

    /** Saves every write still held back. */
    void flush(BackingStore<K, V> store);
}
