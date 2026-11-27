package lfucache;

/**
 * Keeps a use count for every key the cache holds, with the keys grouped in buckets by count, and chooses the key to
 * evict: one with the lowest count. Adding, using and evicting a key are all O(1).
 */
public final class LfuPolicy<K> {

    /** The cache has just stored this key: its first use. */
    public void keyAdded(K key) {
        throw new UnsupportedOperationException("Part 1: give the key a count of 1, in the bucket for 1");
    }

    /** The cache has just read this key, or replaced its value: one more use. */
    public void keyUsed(K key) {
        throw new UnsupportedOperationException("Part 1: move the key to the bucket for its count plus one");
    }

    /** Chooses a key with the lowest count, forgets it, and returns it. */
    public K evict() {
        throw new UnsupportedOperationException("Part 1: take a key from the bucket for the lowest count");
    }

    /** How many times the key was used since it was added; 0 for a key the policy does not track. */
    public int frequency(K key) {
        throw new UnsupportedOperationException("Part 1: look up the key's count");
    }
}
