package ratelimiter;

import java.time.Clock;
import java.time.Duration;
import java.util.Objects;

/**
 * Approximates a sliding window with two counts: this fixed window's, and the previous window's,
 * weighted by how much of it the sliding window still covers. It keeps O(1) state per client.
 */
final class SlidingWindowCounter implements Limiter {
    private final Object lock = new Object();
    private final int limit;
    private final long windowMillis;
    private final Clock clock;
    private long lastMillis = Long.MIN_VALUE; // guarded by lock
    private long currentWindow = Long.MIN_VALUE; // guarded by lock
    private long currentCount; // guarded by lock
    private long previousCount; // guarded by lock

    SlidingWindowCounter(int limit, Duration window, Clock clock) {
        this.limit = limit;
        this.windowMillis = window.toMillis();
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    @Override
    public boolean tryAcquire() {
        synchronized (lock) {
            long now = Math.max(clock.millis(), lastMillis);
            lastMillis = now;
            roll(Math.floorDiv(now, windowMillis));
            long intoWindow = Math.floorMod(now, windowMillis);
            // previous * (window - into) / window + current < limit, without dividing
            long weighted =
                    previousCount * (windowMillis - intoWindow) + currentCount * windowMillis;
            if (weighted >= (long) limit * windowMillis) {
                return false;
            }
            currentCount++;
            return true;
        }
    }

    /** Moves to a new window: the current count becomes the previous one, or zero after a gap. */
    private void roll(long window) {
        if (window == currentWindow) {
            return;
        }
        previousCount = window == currentWindow + 1 ? currentCount : 0;
        currentCount = 0;
        currentWindow = window;
    }
}
