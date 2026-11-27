package lfucache;

import java.util.List;

/** Evicts the key used least recently, however often it was used. Every method except evictionOrder is O(1). */
public final class LruPolicy<K> implements EvictionPolicy<K> {

    @Override
    public void keyAdded(K key) {
        throw new UnsupportedOperationException("Part 3: track the key as the most recently used");
    }

    @Override
    public void keyUsed(K key) {
        throw new UnsupportedOperationException("Part 3: make the key the most recently used");
    }

    @Override
    public K evict() {
        throw new UnsupportedOperationException("Part 3: forget and return the key used least recently");
    }

    @Override
    public List<K> evictionOrder() {
        throw new UnsupportedOperationException("Part 3: list the keys from least to most recently used");
    }
}
