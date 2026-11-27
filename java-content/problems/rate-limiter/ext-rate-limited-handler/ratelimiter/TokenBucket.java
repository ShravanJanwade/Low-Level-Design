package ratelimiter;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Objects;

/**
 * A token bucket for one client: it holds up to {@code capacity} tokens and earns one more every
 * {@code refillInterval}. Each request takes a token, so bursts are allowed up to the capacity.
 * Thread-safe: one private lock guards the tokens, and the clock is read while holding it.
 */
public final class TokenBucket implements Limiter {
    private final Object lock = new Object();
    private final int capacity;
    private final long refillNanos;
    private final Clock clock;
    private int tokens; // guarded by lock
    private Instant lastRefill; // guarded by lock

    /** Creates a full bucket that reads the time from {@code clock}. */
    public TokenBucket(int capacity, Duration refillInterval, Clock clock) {
        if (capacity < 1) {
            throw new IllegalArgumentException("capacity must be at least 1, but was " + capacity);
        }
        Objects.requireNonNull(refillInterval, "refillInterval");
        if (refillInterval.isZero() || refillInterval.isNegative()) {
            throw new IllegalArgumentException(
                    "refillInterval must be positive, but was " + refillInterval);
        }
        this.capacity = capacity;
        this.refillNanos = refillInterval.toNanos();
        this.clock = Objects.requireNonNull(clock, "clock");
        this.tokens = capacity;
        this.lastRefill = clock.instant();
    }

    /** Takes one token if there is one: true lets the request through, false rejects it. */
    @Override
    public boolean tryAcquire() {
        synchronized (lock) {
            refill(clock.instant());
            if (tokens == 0) {
                return false;
            }
            tokens--;
            return true;
        }
    }

    /** The tokens available right now, after adding any earned since the last call. */
    public int availableTokens() {
        synchronized (lock) {
            refill(clock.instant());
            return tokens;
        }
    }

    /** Adds the tokens earned since the last refill. Time spent full earns nothing. */
    private void refill(Instant now) {
        if (!now.isAfter(lastRefill)) {
            return;
        }
        if (tokens == capacity) {
            lastRefill = now;
            return;
        }
        long earned = Duration.between(lastRefill, now).toNanos() / refillNanos;
        if (tokens + earned >= capacity) {
            tokens = capacity;
            lastRefill = now;
        } else {
            tokens += (int) earned;
            lastRefill = lastRefill.plusNanos(earned * refillNanos);
        }
    }
}
