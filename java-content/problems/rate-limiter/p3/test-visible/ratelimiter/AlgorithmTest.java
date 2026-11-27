package ratelimiter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Limit policies")
class AlgorithmTest {
    private static final Duration ONE_SECOND = Duration.ofSeconds(1);

    private final TestClock clock = new TestClock();

    @Test
    @DisplayName("a token bucket policy builds a bucket with those numbers")
    void tokenBucketPolicy() {
        Limiter bucket = LimitPolicy.tokenBucket(2, Duration.ofMillis(500)).newLimiter(clock);

        assertEquals(List.of(true, true, false), attempts(bucket, 3));
    }

    @Test
    @DisplayName("a fixed window allows its limit, then rejects until the window ends")
    void fixedWindowAllowsItsLimit() {
        Limiter window = LimitPolicy.fixedWindow(3, ONE_SECOND).newLimiter(clock);

        assertEquals(List.of(true, true, true, false), attempts(window, 4));
    }

    @Test
    @DisplayName("a fixed window starts counting again in each new window")
    void fixedWindowStartsAgain() {
        Limiter window = LimitPolicy.fixedWindow(2, ONE_SECOND).newLimiter(clock);
        attempts(window, 3);

        clock.advance(ONE_SECOND);

        assertEquals(List.of(true, true, false), attempts(window, 3));
    }

    @Test
    @DisplayName("a sliding window counts the requests in the last window, wherever it starts")
    void slidingWindowCountsTheLastWindow() {
        Limiter log = LimitPolicy.slidingWindow(2, ONE_SECOND).newLimiter(clock);
        clock.advance(Duration.ofMillis(700));
        log.tryAcquire();
        clock.advance(Duration.ofMillis(500));
        log.tryAcquire();

        clock.advance(Duration.ofMillis(100));

        assertFalse(
                log.tryAcquire(), "the requests at 0.7 s and 1.2 s both fall in the last second");
    }

    @Test
    @DisplayName("a sliding window lets a request through once the oldest one is a window old")
    void slidingWindowFreesTheOldestRequest() {
        Limiter log = LimitPolicy.slidingWindow(1, ONE_SECOND).newLimiter(clock);
        log.tryAcquire();

        clock.advance(ONE_SECOND);

        assertTrue(log.tryAcquire());
    }

    static List<Boolean> attempts(Limiter limiter, int count) {
        List<Boolean> results = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            results.add(limiter.tryAcquire());
        }
        return results;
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
