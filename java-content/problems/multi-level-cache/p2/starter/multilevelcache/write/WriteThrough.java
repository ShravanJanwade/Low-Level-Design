package multilevelcache.write;

import multilevelcache.store.BackingStore;

/** Saves every write to the store at once, so the store is never behind the cache. */
public final class WriteThrough<K, V> implements WritePolicy<K, V> {
    @Override
    public void written(K key, V value, BackingStore<K, V> store) {
        throw new UnsupportedOperationException("Part 2: save the value to the store right away");
    }

    @Override
    public void evicted(K key, BackingStore<K, V> store) {
        throw new UnsupportedOperationException("Part 2: nothing to save: the store already has it");
    }

    @Override
    public void flush(BackingStore<K, V> store) {
        throw new UnsupportedOperationException("Part 2: nothing is ever held back");
    }
}
