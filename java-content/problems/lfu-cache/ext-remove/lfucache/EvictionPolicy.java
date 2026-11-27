package lfucache;

import java.util.List;

/**
 * Decides which key a full cache evicts. The cache reports each key it stores and each use, and asks for a key to
 * evict when a new key needs room. Leave this file as it is.
 */
public interface EvictionPolicy<K> {
    /** The cache has just stored this key. Throws IllegalArgumentException for a key the policy already tracks. */
    void keyAdded(K key);

    /** The cache has just read this key, or replaced its value. Throws IllegalArgumentException for an untracked key. */
    void keyUsed(K key);

    /** A caller has removed this key from the cache. Throws IllegalArgumentException for an untracked key. */
    void keyRemoved(K key);

    /** Chooses the key to evict, forgets it, and returns it. Throws IllegalStateException if no key is tracked. */
    K evict();

    /** Every tracked key, in the order the policy would evict them. A snapshot: reading it changes nothing. */
    List<K> evictionOrder();
}
