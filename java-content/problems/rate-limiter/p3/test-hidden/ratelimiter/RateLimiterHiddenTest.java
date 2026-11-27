package ratelimiter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("RateLimiter, hidden cases")
class RateLimiterHiddenTest {
    private static final Duration ONE_SECOND = Duration.ofSeconds(1);
    private static final Clock CLOCK =
            Clock.fixed(Instant.parse("2026-01-05T09:00:00Z"), ZoneOffset.UTC);

    @Test
    @DisplayName("a null client id is rejected")
    void nullClientId() {
        RateLimiter limiter = new RateLimiter(LimitPolicy.tokenBucket(1, ONE_SECOND), CLOCK);

        assertThrows(NullPointerException.class, () -> limiter.allow(null));
    }

    @Test
    @DisplayName("a null default policy is rejected")
    void nullDefaultPolicy() {
        assertThrows(NullPointerException.class, () -> new RateLimiter(null, CLOCK));
    }

    @Test
    @DisplayName("a null clock is rejected")
    void nullClock() {
        assertThrows(
                NullPointerException.class,
                () -> new RateLimiter(LimitPolicy.tokenBucket(1, ONE_SECOND), null));
    }

    @Test
    @DisplayName("a null map of client policies is rejected")
    void nullClientPolicies() {
        assertThrows(
                NullPointerException.class,
                () -> new RateLimiter(LimitPolicy.tokenBucket(1, ONE_SECOND), null, CLOCK));
    }

    @Test
    @DisplayName("the client policies are copied, so changing the map later changes nothing")
    void clientPoliciesAreCopied() {
        Map<String, LimitPolicy> policies = new HashMap<>();
        RateLimiter limiter =
                new RateLimiter(LimitPolicy.tokenBucket(1, ONE_SECOND), policies, CLOCK);

        policies.put("ana", LimitPolicy.fixedWindow(5, ONE_SECOND));

        assertEquals(List.of(true, false), RateLimiterTest.attempts(limiter, "ana", 2));
    }

    @Test
    @DisplayName("a client's limiter is built once and kept for its later requests")
    void limiterIsBuiltOnce() {
        AtomicInteger built = new AtomicInteger();
        LimitPolicy counting =
                clock -> {
                    built.incrementAndGet();
                    return LimitPolicy.tokenBucket(5, ONE_SECOND).newLimiter(clock);
                };
        RateLimiter limiter = new RateLimiter(counting, CLOCK);

        RateLimiterTest.attempts(limiter, "ana", 3);

        assertEquals(1, built.get());
    }

    @Test
    @DisplayName("clients on the same policy never share a limiter")
    void clientsNeverShare() {
        RateLimiter limiter = new RateLimiter(LimitPolicy.tokenBucket(1, ONE_SECOND), CLOCK);
        limiter.allow("ana");

        assertTrue(limiter.allow("ben"));
    }
}
