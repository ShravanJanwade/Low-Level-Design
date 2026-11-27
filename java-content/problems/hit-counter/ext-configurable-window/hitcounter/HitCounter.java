package hitcounter;

import java.time.Clock;
import java.time.Duration;
import java.util.Arrays;
import java.util.Objects;

/** Counts hits in a sliding window with a circular buffer of one-second buckets, so memory never grows. */
public final class HitCounter {
    /** The default window, in seconds: five minutes. */
    public static final int WINDOW_SECONDS = 300;

    private final Clock clock;
    private final int windowSeconds;
    private final long[] bucketSecond;
    private final int[] bucketHits;

    public HitCounter(Clock clock) {
        this(clock, Duration.ofSeconds(WINDOW_SECONDS));
    }

    /** A counter whose window is any whole number of seconds, one bucket per second. */
    public HitCounter(Clock clock, Duration window) {
        this.clock = Objects.requireNonNull(clock, "clock");
        if (window.getSeconds() < 1 || window.getNano() != 0) {
            throw new IllegalArgumentException("The window must be a whole number of seconds, at least one: " + window);
        }
        this.windowSeconds = Math.toIntExact(window.getSeconds());
        this.bucketSecond = new long[windowSeconds];
        this.bucketHits = new int[windowSeconds];
        Arrays.fill(bucketSecond, Long.MIN_VALUE);
    }

    /** Records one hit in the bucket for the clock's current second, clearing what the bucket held one window ago. */
    public void hit() {
        long now = clock.instant().getEpochSecond();
        int slot = Math.floorMod(now, windowSeconds);
        if (bucketSecond[slot] != now) {
            bucketSecond[slot] = now;
            bucketHits[slot] = 0;
        }
        bucketHits[slot]++;
    }

    /** Hits in the window: those from the current second and the seconds before it, back to the window's length. */
    public int count() {
        long oldestCounted = clock.instant().getEpochSecond() - windowSeconds + 1;
        int total = 0;
        for (int slot = 0; slot < windowSeconds; slot++) {
            if (bucketSecond[slot] >= oldestCounted) {
                total += bucketHits[slot];
            }
        }
        return total;
    }
}
