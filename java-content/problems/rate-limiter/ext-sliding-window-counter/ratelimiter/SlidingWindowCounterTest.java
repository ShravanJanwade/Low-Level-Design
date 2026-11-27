package ratelimiter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Sliding window counter")
class SlidingWindowCounterTest {
    private static final Duration ONE_SECOND = Duration.ofSeconds(1);

    private final TestClock clock = new TestClock();

    @Test
    @DisplayName("the previous window's requests count for less as the window slides on")
    void previousWindowFadesOut() {
        Limiter counter = LimitPolicy.slidingWindowCounter(4, ONE_SECOND).newLimiter(clock);
        attempts(counter, 4);
        clock.advance(Duration.ofMillis(1_250));
        List<Boolean> quarterWay = attempts(counter, 2);

        clock.advance(Duration.ofMillis(250));

        assertEquals(List.of(true, false), quarterWay, "4 x 0.75 = 3 earlier requests still count");
        assertEquals(List.of(true, false), attempts(counter, 2), "now 4 x 0.5 + 1 = 3 count");
    }

    @Test
    @DisplayName("it refuses most of a burst across a window boundary")
    void refusesTheBoundaryBurst() {
        Limiter counter = LimitPolicy.slidingWindowCounter(3, ONE_SECOND).newLimiter(clock);
        clock.advance(Duration.ofMillis(900));
        attempts(counter, 3);

        clock.advance(Duration.ofMillis(100));

        assertEquals(List.of(false, false, false), attempts(counter, 3));
    }

    @Test
    @DisplayName("after a quiet window, old requests no longer count")
    void quietWindowClearsTheCount() {
        Limiter counter = LimitPolicy.slidingWindowCounter(2, ONE_SECOND).newLimiter(clock);
        attempts(counter, 2);

        clock.advance(Duration.ofSeconds(2));

        assertEquals(List.of(true, true, false), attempts(counter, 3));
    }

    @Test
    @DisplayName("a counter policy rejects a limit below one")
    void rejectsLimitBelowOne() {
        assertThrows(
                IllegalArgumentException.class,
                () -> LimitPolicy.slidingWindowCounter(0, ONE_SECOND));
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
