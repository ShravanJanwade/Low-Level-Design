package lfucache;

import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

/**
 * Keeps a use count for every key the cache holds, with the keys grouped in buckets by count, and chooses the key to
 * evict: one with the lowest count. Adding, using and evicting a key are all O(1).
 */
public final class LfuPolicy<K> {
    private final Map<K, Integer> frequencies = new HashMap<>();
    /** For each use count, the keys that have it. Part 1 breaks ties in any order. */
    private final Map<Integer, Set<K>> buckets = new HashMap<>();
    /** The lowest count any key has, so eviction never searches. */
    private int minFrequency;

    /** The cache has just stored this key: its first use. */
    public void keyAdded(K key) {
        if (frequencies.putIfAbsent(Objects.requireNonNull(key, "key"), 1) != null) {
            throw new IllegalArgumentException("The policy already tracks " + key);
        }
        buckets.computeIfAbsent(1, count -> new HashSet<>()).add(key);
        minFrequency = 1;
    }

    /** The cache has just read this key, or replaced its value: one more use. */
    public void keyUsed(K key) {
        Integer tracked = frequencies.get(Objects.requireNonNull(key, "key"));
        if (tracked == null) {
            throw new IllegalArgumentException("The policy does not track " + key);
        }
        int count = tracked;
        Set<K> bucket = buckets.get(count);
        bucket.remove(key);
        if (bucket.isEmpty()) {
            buckets.remove(count);
            if (minFrequency == count) {
                minFrequency = count + 1;
            }
        }
        frequencies.put(key, count + 1);
        buckets.computeIfAbsent(count + 1, next -> new HashSet<>()).add(key);
    }

    /** Chooses a key with the lowest count, forgets it, and returns it. */
    public K evict() {
        if (frequencies.isEmpty()) {
            throw new IllegalStateException("There is no key to evict");
        }
        Set<K> lowest = buckets.get(minFrequency);
        if (lowest == null) {
            // Only after an eviction emptied the lowest bucket and no key was added since. The cache always adds a
            // key straight after it evicts, so this search never runs inside the cache.
            minFrequency = Collections.min(buckets.keySet());
            lowest = buckets.get(minFrequency);
        }
        Iterator<K> keys = lowest.iterator();
        K victim = keys.next();
        keys.remove();
        if (lowest.isEmpty()) {
            buckets.remove(minFrequency);
        }
        frequencies.remove(victim);
        return victim;
    }

    /** How many times the key was used since it was added; 0 for a key the policy does not track. */
    public int frequency(K key) {
        return frequencies.getOrDefault(Objects.requireNonNull(key, "key"), 0);
    }

    /** Part 2: every key, in the order they would be evicted: lowest count first, least recently used first within a count. */
    public List<K> evictionOrder() {
        throw new UnsupportedOperationException("Part 2: list the buckets from the lowest count up");
    }
}
