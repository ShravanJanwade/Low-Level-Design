package multilevelcache.eviction;

import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.Map;

/** Evicts the least frequently used key; among keys used equally often, the one used longest ago. */
public final class LfuEviction<K> implements EvictionPolicy<K> {
    private final Map<K, Integer> uses = new HashMap<>();
    private final LinkedHashSet<K> recency = new LinkedHashSet<>(); // least recently used first, to break ties

    @Override
    public void added(K key) {
        uses.put(key, 1);
        touch(key);
    }

    @Override
    public void accessed(K key) {
        uses.merge(key, 1, Integer::sum);
        touch(key);
    }

    /** O(n) in the layer's size; frequency buckets would make it O(1). */
    @Override
    public K victim() {
        K victim = null;
        int fewest = Integer.MAX_VALUE;
        for (K key : recency) { // oldest first, so a tie goes to the least recently used key
            int count = uses.get(key);
            if (count < fewest) {
                fewest = count;
                victim = key;
            }
        }
        recency.remove(victim);
        uses.remove(victim);
        return victim;
    }

    private void touch(K key) {
        recency.remove(key);
        recency.add(key);
    }
}
