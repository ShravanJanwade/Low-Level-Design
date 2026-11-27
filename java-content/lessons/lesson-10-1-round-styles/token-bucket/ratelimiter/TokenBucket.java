package ratelimiter;

import java.time.Clock;
import java.util.Objects;

/** A token bucket for one client: it holds up to capacity tokens and earns one back every refillMillis. */
public final class TokenBucket {
    private final int capacity;
    private final long refillMillis;
    private final Clock clock;
    private int tokens;
    private long lastRefillMillis;

    public TokenBucket(int capacity, long refillMillis, Clock clock) {
        if (capacity <= 0) {
            throw new IllegalArgumentException("capacity must be positive: " + capacity);
        }
        if (refillMillis <= 0) {
            throw new IllegalArgumentException("refillMillis must be positive: " + refillMillis);
        }
        this.capacity = capacity;
        this.refillMillis = refillMillis;
        this.clock = Objects.requireNonNull(clock, "clock");
        this.tokens = capacity;
        this.lastRefillMillis = clock.millis();
    }

    /** Spends a token if one is left. O(1): the refill is worked out from the time since the last one. */
    public boolean tryAcquire() {
        refill();
        if (tokens == 0) {
            return false;
        }
        tokens--;
        return true;
    }

    private void refill() {
        long earned = (clock.millis() - lastRefillMillis) / refillMillis;
        if (earned <= 0) {
            return;
        }
        tokens = (int) Math.min(capacity, tokens + earned);
        lastRefillMillis += earned * refillMillis;
    }
}
