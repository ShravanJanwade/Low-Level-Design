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
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Limit policies, hidden cases")
class AlgorithmHiddenTest {
    private static final Duration ONE_SECOND = Duration.ofSeconds(1);

    private final TestClock clock = new TestClock();

    @Test
    @DisplayName("a fixed window allows a burst of twice its limit across a window boundary")
    void fixedWindowBurstAtTheBoundary() {
        Limiter window = LimitPolicy.fixedWindow(3, ONE_SECOND).newLimiter(clock);
        clock.advance(Duration.ofMillis(900));
        List<Boolean> before = attempts(window, 3);

        clock.advance(Duration.ofMillis(100));

        assertEquals(List.of(true, true, true), before);
        assertEquals(List.of(true, true, true), attempts(window, 3), "a new window has begun");
    }

    @Test
    @DisplayName("a sliding window refuses the same burst across the boundary")
    void slidingWindowRefusesTheBurst() {
        Limiter log = LimitPolicy.slidingWindow(3, ONE_SECOND).newLimiter(clock);
        clock.advance(Duration.ofMillis(900));
        attempts(log, 3);

        clock.advance(Duration.ofMillis(100));

        assertEquals(List.of(false, false, false), attempts(log, 3));
    }

    @Test
    @DisplayName("fixed windows line up with the clock, not with the first request")
    void fixedWindowsLineUpWithTheClock() {
        Limiter window = LimitPolicy.fixedWindow(1, ONE_SECOND).newLimiter(clock);
        clock.advance(Duration.ofMillis(999));
        window.tryAcquire();

        clock.advance(Duration.ofMillis(1));

        assertTrue(window.tryAcquire(), "09:00:01 starts a new one-second window");
    }

    @Test
    @DisplayName("a rejected request does not use up a sliding window")
    void rejectedRequestsAreNotLogged() {
        Limiter log = LimitPolicy.slidingWindow(2, ONE_SECOND).newLimiter(clock);
        attempts(log, 2);
        clock.advance(Duration.ofMillis(500));
        attempts(log, 2);

        clock.advance(Duration.ofMillis(500));

        assertEquals(List.of(true, true), attempts(log, 2));
    }

    @Test
    @DisplayName("a clock that steps back gives a fixed window no extra requests")
    void fixedWindowIgnoresAClockSteppingBack() {
        Limiter window = LimitPolicy.fixedWindow(2, ONE_SECOND).newLimiter(clock);
        clock.advance(ONE_SECOND);
        attempts(window, 2);

        clock.advance(ONE_SECOND.negated());

        assertFalse(window.tryAcquire());
    }

    @Test
    @DisplayName("a clock that steps back gives a sliding window no extra requests")
    void slidingWindowIgnoresAClockSteppingBack() {
        Limiter log = LimitPolicy.slidingWindow(2, ONE_SECOND).newLimiter(clock);
        clock.advance(Duration.ofSeconds(2));
        attempts(log, 2);

        clock.advance(Duration.ofMillis(-1_500));

        assertFalse(log.tryAcquire());
    }

    @Test
    @DisplayName("each limiter a policy builds has state of its own")
    void eachLimiterHasItsOwnState() {
        LimitPolicy policy = LimitPolicy.fixedWindow(1, ONE_SECOND);
        Limiter first = policy.newLimiter(clock);
        first.tryAcquire();

        Limiter second = policy.newLimiter(clock);

        assertTrue(second.tryAcquire());
    }

    @Test
    @DisplayName("a fixed window rejects a limit below one")
    void fixedWindowRejectsLimitBelowOne() {
        assertThrows(IllegalArgumentException.class, () -> LimitPolicy.fixedWindow(0, ONE_SECOND));
    }

    @Test
    @DisplayName("a sliding window rejects a window shorter than a millisecond")
    void slidingWindowRejectsATinyWindow() {
        assertThrows(
                IllegalArgumentException.class,
                () -> LimitPolicy.slidingWindow(2, Duration.ofNanos(500)));
    }

    @Test
    @DisplayName("a token bucket policy rejects a zero refill interval")
    void tokenBucketRejectsZeroInterval() {
        assertThrows(
                IllegalArgumentException.class, () -> LimitPolicy.tokenBucket(2, Duration.ZERO));
    }

    @Test
    @DisplayName("a window policy rejects a null window")
    void windowPolicyRejectsNullWindow() {
        assertThrows(NullPointerException.class, () -> LimitPolicy.fixedWindow(2, null));
    }

    private static List<Boolean> attempts(Limiter limiter, int count) {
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
