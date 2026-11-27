package ratelimiter;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("TokenBucket")
class TokenBucketTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-01-01T09:00:00Z"));

    @Test
    @DisplayName("allows requests until the bucket is empty")
    void allowsUntilEmpty() {
        TokenBucket bucket = new TokenBucket(2, Duration.ofSeconds(1), clock);

        assertTrue(bucket.tryAcquire());
        assertTrue(bucket.tryAcquire());
        assertFalse(bucket.tryAcquire());
    }

    @Test
    @DisplayName("gets one token back for each second that passes")
    void refillsOverTime() {
        TokenBucket bucket = new TokenBucket(1, Duration.ofSeconds(1), clock);
        bucket.tryAcquire();

        clock.advance(Duration.ofSeconds(1));

        assertTrue(bucket.tryAcquire());
    }

    @Test
    @DisplayName("never holds more tokens than its capacity")
    void capsAtCapacity() {
        TokenBucket bucket = new TokenBucket(2, Duration.ofSeconds(1), clock);

        clock.advance(Duration.ofMinutes(1));

        assertTrue(bucket.tryAcquire());
        assertTrue(bucket.tryAcquire());
        assertFalse(bucket.tryAcquire());
    }

    @Test
    @DisplayName("rejects a capacity of zero")
    void rejectsZeroCapacity() {
        assertThrows(IllegalArgumentException.class, () -> new TokenBucket(0, Duration.ofSeconds(1), clock));
    }
}
