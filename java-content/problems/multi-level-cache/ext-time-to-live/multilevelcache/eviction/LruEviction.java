package multilevelcache.eviction;

import java.util.Iterator;
import java.util.LinkedHashSet;

/** Evicts the least recently used key: the one added or used longest ago. */
public final class LruEviction<K> implements EvictionPolicy<K> {
    private final LinkedHashSet<K> order = new LinkedHashSet<>(); // least recently used first

    @Override
    public void added(K key) {
        touch(key);
    }

    @Override
    public void accessed(K key) {
        touch(key);
    }

    @Override
    public void removed(K key) {
        order.remove(key);
    }

    @Override
    public K victim() {
        Iterator<K> oldest = order.iterator();
        K key = oldest.next();
        oldest.remove();
        return key;
    }

    private void touch(K key) {
        order.remove(key);
        order.add(key);
    }
}
