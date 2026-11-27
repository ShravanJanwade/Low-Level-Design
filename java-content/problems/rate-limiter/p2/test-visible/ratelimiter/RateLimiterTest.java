package ratelimiter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("RateLimiter")
class RateLimiterTest {
    private static final Duration ONE_SECOND = Duration.ofSeconds(1);

    private final TestClock clock = new TestClock();

    @Test
    @DisplayName("each client has a limit of its own")
    void eachClientHasItsOwnLimit() {
        RateLimiter limiter = new RateLimiter(LimitPolicy.tokenBucket(2, ONE_SECOND), clock);
        attempts(limiter, "ana", 3);

        assertTrue(limiter.allow("ben"), "ana using up her limit leaves ben's alone");
    }

    @Test
    @DisplayName("a client with its own policy follows it, and everyone else gets the default")
    void clientPolicyOverridesTheDefault() {
        Map<String, LimitPolicy> policies = Map.of("pro", LimitPolicy.fixedWindow(5, ONE_SECOND));
        RateLimiter limiter =
                new RateLimiter(LimitPolicy.tokenBucket(1, ONE_SECOND), policies, clock);

        assertEquals(List.of(true, true, true, true, true, false), attempts(limiter, "pro", 6));
        assertEquals(List.of(true, false), attempts(limiter, "ana", 2));
    }

    @Test
    @DisplayName("a client's limit carries on from one request to the next over time")
    void limitCarriesOnOverTime() {
        RateLimiter limiter = new RateLimiter(LimitPolicy.fixedWindow(2, ONE_SECOND), clock);
        attempts(limiter, "ana", 3);

        clock.advance(ONE_SECOND);

        assertEquals(List.of(true, true, false), attempts(limiter, "ana", 3));
    }

    static List<Boolean> attempts(RateLimiter limiter, String client, int count) {
        List<Boolean> results = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            results.add(limiter.allow(client));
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
