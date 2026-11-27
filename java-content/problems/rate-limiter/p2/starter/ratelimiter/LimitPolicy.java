package ratelimiter;

import java.time.Clock;
import java.time.Duration;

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
        throw new UnsupportedOperationException(
                "Part 2: check the numbers now, then build a TokenBucket for each client");
    }

    /** At most {@code limit} requests in each fixed window of time, counted from the epoch. */
    static LimitPolicy fixedWindow(int limit, Duration window) {
        throw new UnsupportedOperationException(
                "Part 2: check the numbers now, then build a fixed window counter for each client");
    }

    /** At most {@code limit} requests in any {@code window} of time, wherever it starts. */
    static LimitPolicy slidingWindow(int limit, Duration window) {
        throw new UnsupportedOperationException(
                "Part 2: check the numbers now, then build a sliding window log for each client");
    }
}
