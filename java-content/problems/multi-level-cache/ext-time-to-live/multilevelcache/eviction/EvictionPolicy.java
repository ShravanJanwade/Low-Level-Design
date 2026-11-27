package multilevelcache.eviction;

/** Decides which key a full cache layer gives up. The layer tells it about every key it adds, uses or drops. */
public interface EvictionPolicy<K> {
    /** A new key was added to the layer. */
    void added(K key);

    /** A key already in the layer was read or overwritten. */
    void accessed(K key);

    /** A key left the layer for another reason, such as expiring, so the policy should forget it. */
    void removed(K key);

    /** Chooses the key to evict, and stops tracking it. Called only when the layer is full. */
    K victim();
}
