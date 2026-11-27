package lfucache;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.Iterator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/**
 * Keeps a use count for every key the cache holds, with the keys grouped in buckets by count, and chooses the key to
 * evict: the one with the lowest count, and among those, the one used least recently. Adding, using and evicting a
 * key are all O(1). Part 3: its methods already match EvictionPolicy, so it implements that interface.
 */
public final class LfuPolicy<K> implements EvictionPolicy<K> {
    private final Map<K, Integer> frequencies = new HashMap<>();
    /** For each use count, the keys that have it, least recently used first: a used key joins the end of its new bucket. */
    private final Map<Integer, LinkedHashSet<K>> buckets = new HashMap<>();
    /** The lowest count any key has, so eviction never searches. */
    private int minFrequency;

    /** The cache has just stored this key: its first use. */
    public void keyAdded(K key) {
        if (frequencies.putIfAbsent(Objects.requireNonNull(key, "key"), 1) != null) {
            throw new IllegalArgumentException("The policy already tracks " + key);
        }
        buckets.computeIfAbsent(1, count -> new LinkedHashSet<>()).add(key);
        minFrequency = 1;
    }

    /** The cache has just read this key, or replaced its value: one more use. */
    public void keyUsed(K key) {
        Integer tracked = frequencies.get(Objects.requireNonNull(key, "key"));
        if (tracked == null) {
            throw new IllegalArgumentException("The policy does not track " + key);
        }
        int count = tracked;
        LinkedHashSet<K> bucket = buckets.get(count);
        bucket.remove(key);
        if (bucket.isEmpty()) {
            buckets.remove(count);
            if (minFrequency == count) {
                minFrequency = count + 1;
            }
        }
        frequencies.put(key, count + 1);
        buckets.computeIfAbsent(count + 1, next -> new LinkedHashSet<>()).add(key);
    }

    /** Chooses the key used least recently among those with the lowest count, forgets it, and returns it. */
    public K evict() {
        if (frequencies.isEmpty()) {
            throw new IllegalStateException("There is no key to evict");
        }
        LinkedHashSet<K> lowest = buckets.get(minFrequency);
        if (lowest == null) {
            // Only after an eviction emptied the lowest bucket and no key was added since. The cache always adds a
            // key straight after it evicts, so this search never runs inside the cache.
            minFrequency = Collections.min(buckets.keySet());
            lowest = buckets.get(minFrequency);
        }
        Iterator<K> leastRecentFirst = lowest.iterator();
        K victim = leastRecentFirst.next();
        leastRecentFirst.remove();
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

    /** Every key, in the order they would be evicted: lowest count first, least recently used first within a count. */
    public List<K> evictionOrder() {
        List<Integer> counts = new ArrayList<>(buckets.keySet());
        Collections.sort(counts);
        List<K> order = new ArrayList<>(frequencies.size());
        for (int count : counts) {
            order.addAll(buckets.get(count));
        }
        return List.copyOf(order);
    }
}
