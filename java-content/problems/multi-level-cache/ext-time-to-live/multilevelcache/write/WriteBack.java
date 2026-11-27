package multilevelcache.write;

import java.util.LinkedHashMap;
import java.util.Map;
import multilevelcache.store.BackingStore;

/** Holds writes back, and saves each one only when the cache drops it or is flushed. Safe to share. */
public final class WriteBack<K, V> implements WritePolicy<K, V> {
    private final Map<K, V> pending = new LinkedHashMap<>(); // the latest value of each unsaved key, oldest first

    @Override
    public synchronized void written(K key, V value, BackingStore<K, V> store) {
        pending.remove(key); // a key written again moves to the back of the line
        pending.put(key, value);
    }

    @Override
    public synchronized void evicted(K key, BackingStore<K, V> store) {
        V latest = pending.remove(key);
        if (latest != null) {
            store.save(key, latest);
        }
    }

    @Override
    public synchronized void flush(BackingStore<K, V> store) {
        pending.forEach(store::save);
        pending.clear();
    }
}
