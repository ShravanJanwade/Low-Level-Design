package lfucache;

import java.util.Iterator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;

/** Evicts the key stored earliest: first in, first out. Uses change nothing, so a popular key leaves on schedule. */
public final class FifoPolicy<K> implements EvictionPolicy<K> {
    /** Every tracked key, in the order it was stored. */
    private final LinkedHashSet<K> arrivals = new LinkedHashSet<>();

    @Override
    public void keyAdded(K key) {
        if (!arrivals.add(Objects.requireNonNull(key, "key"))) {
            throw new IllegalArgumentException("The policy already tracks " + key);
        }
    }

    @Override
    public void keyUsed(K key) {
        if (!arrivals.contains(Objects.requireNonNull(key, "key"))) {
            throw new IllegalArgumentException("The policy does not track " + key);
        }
    }

    @Override
    public K evict() {
        Iterator<K> earliestFirst = arrivals.iterator();
        if (!earliestFirst.hasNext()) {
            throw new IllegalStateException("There is no key to evict");
        }
        K victim = earliestFirst.next();
        earliestFirst.remove();
        return victim;
    }

    @Override
    public List<K> evictionOrder() {
        return List.copyOf(arrivals);
    }
}
