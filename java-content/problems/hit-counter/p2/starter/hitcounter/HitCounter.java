package hitcounter;

import java.time.Clock;
import java.util.Arrays;
import java.util.Objects;

/** Counts hits in the last five minutes with a circular buffer of one-second buckets, so memory never grows. */
public final class HitCounter {
    /** How far back count() looks, in seconds. */
    public static final int WINDOW_SECONDS = 300;

    private final Clock clock;
    private final long[] bucketSecond = new long[WINDOW_SECONDS];
    private final int[] bucketHits = new int[WINDOW_SECONDS];

    public HitCounter(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "clock");
        Arrays.fill(bucketSecond, Long.MIN_VALUE);
    }

    /** Records one hit in the bucket for the clock's current second, clearing what the bucket held five minutes ago. */
    public void hit() {
        long now = clock.instant().getEpochSecond();
        int slot = Math.floorMod(now, WINDOW_SECONDS);
        if (bucketSecond[slot] != now) {
            bucketSecond[slot] = now;
            bucketHits[slot] = 0;
        }
        bucketHits[slot]++;
    }

    /** Hits in the last five minutes: those from the current second and the 299 before it. */
    public int count() {
        long oldestCounted = clock.instant().getEpochSecond() - WINDOW_SECONDS + 1;
        int total = 0;
        for (int slot = 0; slot < WINDOW_SECONDS; slot++) {
            if (bucketSecond[slot] >= oldestCounted) {
                total += bucketHits[slot];
            }
        }
        return total;
    }
}
