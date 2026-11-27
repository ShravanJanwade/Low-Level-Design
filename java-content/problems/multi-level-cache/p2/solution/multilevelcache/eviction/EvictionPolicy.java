package multilevelcache.eviction;

/** Decides which key a full cache layer gives up. The layer tells it about every key it adds or uses. */
public interface EvictionPolicy<K> {
    /** A new key was added to the layer. */
    void added(K key);

    /** A key already in the layer was read or overwritten. */
    void accessed(K key);

    /** Chooses the key to evict, and stops tracking it. Called only when the layer is full. */
    K victim();
}
