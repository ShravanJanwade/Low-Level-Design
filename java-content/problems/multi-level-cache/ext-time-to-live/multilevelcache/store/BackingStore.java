package multilevelcache.store;

import java.util.Optional;

/** The slow, durable store behind the cache, such as a database: every call is a round trip. */
public interface BackingStore<K, V> {
    Optional<V> load(K key);

    void save(K key, V value);
}
