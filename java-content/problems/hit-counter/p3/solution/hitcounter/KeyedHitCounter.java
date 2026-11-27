package hitcounter;

import java.time.Clock;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;

/**
 * Counts hits in the last five minutes for each key, such as an endpoint or a user, and for all keys together. Safe
 * to share between threads, and it remembers at most maxKeys keys, so memory stays bounded however many keys appear.
 */
public final class KeyedHitCounter<K> {
    private final Clock clock;
    private final int maxKeys;
    private final Object lock = new Object();
    /** Guarded by lock. Keys in the order they were last hit, least recent first. */
    private final Map<K, HitCounter> byKey = new LinkedHashMap<>();
    /** Guarded by lock. Every hit, so total() reads one window instead of scanning every key. */
    private final HitCounter all;

    public KeyedHitCounter(Clock clock) {
        this(clock, Integer.MAX_VALUE);
    }

    /** A counter that remembers at most maxKeys keys, forgetting the key hit least recently to make room. */
    public KeyedHitCounter(Clock clock, int maxKeys) {
        this.clock = Objects.requireNonNull(clock, "clock");
        if (maxKeys < 1) {
            throw new IllegalArgumentException("The counter must have room for at least one key: " + maxKeys);
        }
        this.maxKeys = maxKeys;
        this.all = new HitCounter(clock);
    }

    /** Records one hit for the key, now, and makes it the most recently hit key. */
    public void hit(K key) {
        Objects.requireNonNull(key, "key");
        synchronized (lock) {
            HitCounter counter = byKey.remove(key);
            if (counter == null) {
                forgetLeastRecentIfFull();
                counter = new HitCounter(clock);
            }
            byKey.put(key, counter);
            counter.hit();
            all.hit();
        }
    }

    /** Hits for this key in the last five minutes; 0 for a key never hit or already forgotten. */
    public int count(K key) {
        Objects.requireNonNull(key, "key");
        synchronized (lock) {
            HitCounter counter = byKey.get(key);
            return counter == null ? 0 : counter.count();
        }
    }

    /** Hits for every key together in the last five minutes, including hits on keys that were forgotten. */
    public int total() {
        synchronized (lock) {
            return all.count();
        }
    }

    /** How many keys the counter remembers right now. */
    public int trackedKeys() {
        synchronized (lock) {
            return byKey.size();
        }
    }

    /** Called with the lock held. The first key in the map is the one hit least recently. */
    private void forgetLeastRecentIfFull() {
        if (byKey.size() >= maxKeys) {
            Iterator<K> leastRecent = byKey.keySet().iterator();
            leastRecent.next();
            leastRecent.remove();
        }
    }
}
