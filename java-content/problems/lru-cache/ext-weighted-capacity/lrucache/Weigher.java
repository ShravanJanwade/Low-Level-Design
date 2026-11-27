package lrucache;

/** Says how much of the cache's capacity one entry uses, such as its size in bytes. */
@FunctionalInterface
public interface Weigher<K, V> {
    /** The entry's weight: zero or more, and no more than the cache's maximum weight. */
    int weigh(K key, V value);
}
