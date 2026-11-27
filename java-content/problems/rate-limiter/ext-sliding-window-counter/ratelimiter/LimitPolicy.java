package ratelimiter;

import java.time.Clock;
import java.time.Duration;
import java.util.Objects;

/**
 * A limiting algorithm with its numbers, such as "a token bucket of 5, one token every 200 ms". It
 * builds a fresh limiter for each client, so clients never share state.
 */
@FunctionalInterface
public interface LimitPolicy {
    /** Builds a new limiter, with state of its own, that reads the time from {@code clock}. */
    Limiter newLimiter(Clock clock);

    /** Up to {@code capacity} requests at once, and a token back every {@code refillInterval}. */
    static LimitPolicy tokenBucket(int capacity, Duration refillInterval) {
        requireAtLeastOne(capacity, "capacity");
        requirePositive(refillInterval, "refillInterval");
        return clock -> new TokenBucket(capacity, refillInterval, clock);
    }

    /** At most {@code limit} requests in each fixed window of time, counted from the epoch. */
    static LimitPolicy fixedWindow(int limit, Duration window) {
        requireAtLeastOne(limit, "limit");
        requireWindow(window);
        return clock -> new FixedWindowCounter(limit, window, clock);
    }

    /** At most {@code limit} requests in any {@code window} of time, wherever it starts. */
    static LimitPolicy slidingWindow(int limit, Duration window) {
        requireAtLeastOne(limit, "limit");
        requireWindow(window);
        return clock -> new SlidingWindowLog(limit, window, clock);
    }

    /** Close to a sliding window of {@code limit} requests, with two counters per client. */
    static LimitPolicy slidingWindowCounter(int limit, Duration window) {
        requireAtLeastOne(limit, "limit");
        requireWindow(window);
        return clock -> new SlidingWindowCounter(limit, window, clock);
    }

    private static void requireAtLeastOne(int value, String name) {
        if (value < 1) {
            throw new IllegalArgumentException(name + " must be at least 1, but was " + value);
        }
    }

    private static void requirePositive(Duration value, String name) {
        Objects.requireNonNull(value, name);
        if (value.isZero() || value.isNegative()) {
            throw new IllegalArgumentException(name + " must be positive, but was " + value);
        }
    }

    private static void requireWindow(Duration window) {
        requirePositive(window, "window");
        if (window.toMillis() < 1) {
            throw new IllegalArgumentException("window must be at least 1 ms, but was " + window);
        }
    }
}
