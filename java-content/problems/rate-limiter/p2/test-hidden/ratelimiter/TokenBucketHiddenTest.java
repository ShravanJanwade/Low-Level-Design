package ratelimiter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("TokenBucket, hidden cases")
class TokenBucketHiddenTest {
    private static final Duration EVERY_200_MS = Duration.ofMillis(200);

    private final TestClock clock = new TestClock();

    @Test
    @DisplayName("a capacity below one is rejected")
    void capacityBelowOne() {
        assertThrows(
                IllegalArgumentException.class, () -> new TokenBucket(0, EVERY_200_MS, clock));
    }

    @Test
    @DisplayName("a zero refill interval is rejected")
    void zeroRefillInterval() {
        assertThrows(
                IllegalArgumentException.class, () -> new TokenBucket(3, Duration.ZERO, clock));
    }

    @Test
    @DisplayName("a negative refill interval is rejected")
    void negativeRefillInterval() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new TokenBucket(3, Duration.ofMillis(-200), clock));
    }

    @Test
    @DisplayName("a null refill interval is rejected")
    void nullRefillInterval() {
        assertThrows(NullPointerException.class, () -> new TokenBucket(3, null, clock));
    }

    @Test
    @DisplayName("a null clock is rejected")
    void nullClock() {
        assertThrows(NullPointerException.class, () -> new TokenBucket(3, EVERY_200_MS, null));
    }

    @Test
    @DisplayName("a rejected request takes nothing and delays nothing")
    void rejectedRequestChangesNothing() {
        TokenBucket bucket = new TokenBucket(1, EVERY_200_MS, clock);
        bucket.tryAcquire();
        clock.advance(Duration.ofMillis(100));
        bucket.tryAcquire();

        clock.advance(Duration.ofMillis(100));

        assertTrue(bucket.tryAcquire(), "the token earned at 200 ms is there on time");
    }

    @Test
    @DisplayName("time spent full does not count toward the next token")
    void timeSpentFullEarnsNothing() {
        TokenBucket bucket = new TokenBucket(1, EVERY_200_MS, clock);
        clock.advance(Duration.ofMillis(150));
        bucket.tryAcquire();

        clock.advance(Duration.ofMillis(100));

        assertFalse(
                bucket.tryAcquire(), "the next token is 200 ms after the bucket stops being full");
    }

    @Test
    @DisplayName("several intervals at once earn several tokens")
    void severalIntervalsEarnSeveralTokens() {
        TokenBucket bucket = new TokenBucket(5, EVERY_200_MS, clock);
        takeAll(bucket, 5);

        clock.advance(Duration.ofMillis(650));

        assertEquals(3, bucket.availableTokens());
    }

    @Test
    @DisplayName("a clock that steps back adds no tokens")
    void clockSteppingBackAddsNothing() {
        TokenBucket bucket = new TokenBucket(2, EVERY_200_MS, clock);
        takeAll(bucket, 2);

        clock.advance(Duration.ofSeconds(-30));

        assertEquals(0, bucket.availableTokens());
    }

    @Test
    @DisplayName("availableTokens only looks and takes nothing")
    void availableTokensTakesNothing() {
        TokenBucket bucket = new TokenBucket(2, EVERY_200_MS, clock);

        bucket.availableTokens();

        assertEquals(2, bucket.availableTokens());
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
