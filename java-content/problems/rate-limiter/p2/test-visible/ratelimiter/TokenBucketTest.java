package ratelimiter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("TokenBucket")
class TokenBucketTest {
    private static final Duration EVERY_200_MS = Duration.ofMillis(200);

    private final TestClock clock = new TestClock();

    @Test
    @DisplayName("a new bucket allows a burst up to its capacity")
    void allowsBurstUpToCapacity() {
        TokenBucket bucket = new TokenBucket(3, EVERY_200_MS, clock);

        assertTrue(bucket.tryAcquire());
        assertTrue(bucket.tryAcquire());
        assertTrue(bucket.tryAcquire());
    }

    @Test
    @DisplayName("a request beyond the capacity is rejected")
    void rejectsBeyondCapacity() {
        TokenBucket bucket = new TokenBucket(3, EVERY_200_MS, clock);
        takeAll(bucket, 3);

        assertFalse(bucket.tryAcquire());
    }

    @Test
    @DisplayName("one token comes back after each refill interval")
    void refillsOneTokenPerInterval() {
        TokenBucket bucket = new TokenBucket(3, EVERY_200_MS, clock);
        takeAll(bucket, 3);

        clock.advance(EVERY_200_MS);

        assertTrue(bucket.tryAcquire());
        assertFalse(bucket.tryAcquire());
    }

    @Test
    @DisplayName("progress toward the next token is kept between requests")
    void keepsPartialProgress() {
        TokenBucket bucket = new TokenBucket(3, EVERY_200_MS, clock);
        takeAll(bucket, 3);
        clock.advance(Duration.ofMillis(300));
        bucket.tryAcquire();

        clock.advance(Duration.ofMillis(100));

        assertTrue(bucket.tryAcquire(), "300 ms plus 100 ms is two full intervals");
    }

    @Test
    @DisplayName("the bucket never holds more than its capacity")
    void neverExceedsCapacity() {
        TokenBucket bucket = new TokenBucket(3, EVERY_200_MS, clock);
        takeAll(bucket, 3);

        clock.advance(Duration.ofMinutes(5));

        assertEquals(3, bucket.availableTokens());
    }

    private static void takeAll(TokenBucket bucket, int count) {
        for (int i = 0; i < count; i++) {
            bucket.tryAcquire();
        }
    }

    /** A clock that stands still until the test moves it. */
    static final class TestClock extends Clock {
        private volatile Instant now = Instant.parse("2026-01-05T09:00:00Z");

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            throw new UnsupportedOperationException("the test clock runs on UTC");
        }
    }
}
