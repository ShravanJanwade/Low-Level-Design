package lfucache;

import java.util.Iterator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;

/** Evicts the key used least recently, however often it was used. Every method except evictionOrder is O(1). */
public final class LruPolicy<K> implements EvictionPolicy<K> {
    /** Every tracked key, least recently used first: a used key moves to the end. */
    private final LinkedHashSet<K> order = new LinkedHashSet<>();

    @Override
    public void keyAdded(K key) {
        if (!order.add(Objects.requireNonNull(key, "key"))) {
            throw new IllegalArgumentException("The policy already tracks " + key);
        }
    }

    @Override
    public void keyUsed(K key) {
        if (!order.remove(Objects.requireNonNull(key, "key"))) {
            throw new IllegalArgumentException("The policy does not track " + key);
        }
        order.add(key);
    }

    @Override
    public void keyRemoved(K key) {
        if (!order.remove(Objects.requireNonNull(key, "key"))) {
            throw new IllegalArgumentException("The policy does not track " + key);
        }
    }

    @Override
    public K evict() {
        Iterator<K> leastRecentFirst = order.iterator();
        if (!leastRecentFirst.hasNext()) {
            throw new IllegalStateException("There is no key to evict");
        }
        K victim = leastRecentFirst.next();
        leastRecentFirst.remove();
        return victim;
    }

    @Override
    public List<K> evictionOrder() {
        return List.copyOf(order);
    }
}
