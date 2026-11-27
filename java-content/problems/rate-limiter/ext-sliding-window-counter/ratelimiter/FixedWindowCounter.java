package ratelimiter;

import java.time.Clock;
import java.time.Duration;
import java.util.Objects;

/**
 * Allows up to {@code limit} requests in each fixed window of time, such as each clock minute.
 * Windows are counted from the epoch, so a one-minute window starts at second 0 of the minute.
 * Thread-safe: one private lock guards the count, and the clock is read while holding it.
 */
final class FixedWindowCounter implements Limiter {
    private final Object lock = new Object();
    private final int limit;
    private final long windowMillis;
    private final Clock clock;
    private long currentWindow = Long.MIN_VALUE; // guarded by lock
    private int count; // guarded by lock

    FixedWindowCounter(int limit, Duration window, Clock clock) {
        this.limit = limit;
        this.windowMillis = window.toMillis();
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    @Override
    public boolean tryAcquire() {
        synchronized (lock) {
            long window = Math.floorDiv(clock.millis(), windowMillis);
            if (window > currentWindow) {
                currentWindow = window;
                count = 0;
            }
            if (count == limit) {
                return false;
            }
            count++;
            return true;
        }
    }
}
