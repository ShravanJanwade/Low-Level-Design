package ratelimiter;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Objects;

/** A fixed window: at most a set number of requests per window, counted from zero when the next window starts. */
public final class FixedWindow implements RateLimitAlgorithm {
    private final int limit;
    private final Duration window;
    private final Clock clock;
    private Instant windowStart;
    private int used;

    public FixedWindow(int limit, Duration window, Clock clock) {
        if (limit <= 0) {
            throw new IllegalArgumentException("limit must be positive: " + limit);
        }
        Objects.requireNonNull(window, "window");
        if (window.isZero() || window.isNegative()) {
            throw new IllegalArgumentException("window must be positive: " + window);
        }
        this.limit = limit;
        this.window = window;
        this.clock = Objects.requireNonNull(clock, "clock");
        this.windowStart = clock.instant();
    }

    @Override
    public boolean tryAcquire() {
        long windowsPassed = Duration.between(windowStart, clock.instant()).dividedBy(window);
        if (windowsPassed > 0) {
            windowStart = windowStart.plus(window.multipliedBy(windowsPassed));
            used = 0;
        }
        if (used == limit) {
            return false;
        }
        used++;
        return true;
    }
}
