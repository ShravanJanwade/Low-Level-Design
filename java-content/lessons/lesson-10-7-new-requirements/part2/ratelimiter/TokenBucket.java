package ratelimiter;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Objects;

/** A token bucket for one client: each request spends a token, and tokens come back at a steady rate. */
public final class TokenBucket implements RateLimitAlgorithm {
    private final int capacity;
    private final Duration refillEvery;
    private final Clock clock;
    private int tokens;
    private Instant lastRefill;

    public TokenBucket(int capacity, Duration refillEvery, Clock clock) {
        if (capacity <= 0) {
            throw new IllegalArgumentException("capacity must be positive: " + capacity);
        }
        Objects.requireNonNull(refillEvery, "refillEvery");
        if (refillEvery.isZero() || refillEvery.isNegative()) {
            throw new IllegalArgumentException("refillEvery must be positive: " + refillEvery);
        }
        this.capacity = capacity;
        this.refillEvery = refillEvery;
        this.clock = Objects.requireNonNull(clock, "clock");
        this.tokens = capacity;
        this.lastRefill = clock.instant();
    }

    /** Spends a token if one is left; false means the client must wait. */
    @Override
    public boolean tryAcquire() {
        refill();
        if (tokens == 0) {
            return false;
        }
        tokens--;
        return true;
    }

    private void refill() {
        long periods = Duration.between(lastRefill, clock.instant()).dividedBy(refillEvery);
        if (periods == 0) {
            return;
        }
        tokens = (int) Math.min(capacity, tokens + periods);
        lastRefill = lastRefill.plus(refillEvery.multipliedBy(periods));
    }
}
