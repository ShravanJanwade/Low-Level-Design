package ratelimiter;

import java.time.Clock;
import java.time.Duration;

/**
 * A token bucket for one client: it holds up to {@code capacity} tokens and earns one more every
 * {@code refillInterval}. Part 1: let each request take a token, and refill lazily from the clock.
 */
public final class TokenBucket {

    /** Creates a full bucket that reads the time from {@code clock}. */
    public TokenBucket(int capacity, Duration refillInterval, Clock clock) {
        throw new UnsupportedOperationException(
                "Part 1: check the arguments, then start with a full bucket");
    }

    /** Takes one token if there is one: true lets the request through, false rejects it. */
    public boolean tryAcquire() {
        throw new UnsupportedOperationException(
                "Part 1: add the tokens earned since the last call, then take one if you can");
    }

    /** The tokens available right now, after adding any earned since the last call. */
    public int availableTokens() {
        throw new UnsupportedOperationException(
                "Part 1: add the tokens earned since the last call, then count them");
    }
}
