package lrucache;

/** Hears about every entry the cache evicts, with the reason it left. */
@FunctionalInterface
public interface EvictionListener<K, V> {
    /** Called once for each evicted entry. */
    void onEviction(K key, V value, EvictionCause cause);
}
