package hitcounter;

import java.time.Clock;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Counts hits in the last five minutes for each key, such as an endpoint or a user, and for all keys together. */
public final class KeyedHitCounter<K> {
    private final Clock clock;
    private final Map<K, HitCounter> byKey = new HashMap<>();
    private final HitCounter all;

    public KeyedHitCounter(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
        this.all = new HitCounter(clock);
    }

    /** Part 3: a counter that remembers at most maxKeys keys, forgetting the key hit least recently to make room. */
    public KeyedHitCounter(Clock clock, int maxKeys) {
        throw new UnsupportedOperationException("Part 3: keep the cap, and refuse a cap below one");
    }

    /** Part 3: how many keys the counter remembers right now. */
    public int trackedKeys() {
        throw new UnsupportedOperationException("Part 3: report how many keys have a window");
    }

    /** Records one hit for the key, now. */
    public void hit(K key) {
        Objects.requireNonNull(key, "key");
        byKey.computeIfAbsent(key, k -> new HitCounter(clock)).hit();
        all.hit();
    }

    /** Hits for this key in the last five minutes; 0 for a key never hit. */
    public int count(K key) {
        HitCounter counter = byKey.get(Objects.requireNonNull(key, "key"));
        return counter == null ? 0 : counter.count();
    }

    /** Hits for every key together in the last five minutes, counted by one more window instead of a scan of every key. */
    public int total() {
        return all.count();
    }
}
