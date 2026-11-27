package hitcounter;

import java.time.Clock;

/** Counts hits in the last five minutes with a circular buffer of one-second buckets, so memory never grows. */
public final class HitCounter {
    /** How far back count() looks, in seconds. */
    public static final int WINDOW_SECONDS = 300;

    public HitCounter(Clock clock) {
        throw new UnsupportedOperationException("Part 1: keep the clock and set up 300 one-second buckets");
    }

    /** Records one hit in the bucket for the clock's current second, clearing what the bucket held five minutes ago. */
    public void hit() {
        throw new UnsupportedOperationException("Part 1: add the hit to the bucket for this second");
    }

    /** Hits in the last five minutes: those from the current second and the 299 before it. */
    public int count() {
        throw new UnsupportedOperationException("Part 1: add up the buckets that are still in the window");
    }
}
