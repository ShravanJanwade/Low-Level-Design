package hitcounter;

import java.time.Clock;

/** Counts hits in the last five minutes for each key, such as an endpoint or a user, and for all keys together. */
public final class KeyedHitCounter<K> {

    public KeyedHitCounter(Clock clock) {
        throw new UnsupportedOperationException("Part 2: keep the clock and get ready to count per key");
    }

    /** Records one hit for the key, now. */
    public void hit(K key) {
        throw new UnsupportedOperationException("Part 2: record the hit for this key and in the total");
    }

    /** Hits for this key in the last five minutes; 0 for a key never hit. */
    public int count(K key) {
        throw new UnsupportedOperationException("Part 2: count this key's hits in the window");
    }

    /** Hits for every key together in the last five minutes. */
    public int total() {
        throw new UnsupportedOperationException("Part 2: count every hit in the window");
    }
}
