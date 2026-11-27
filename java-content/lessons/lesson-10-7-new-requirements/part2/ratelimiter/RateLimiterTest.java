package ratelimiter;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("RateLimiter")
class RateLimiterTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-01-01T09:00:00Z"));

    @Test
    @DisplayName("keeps each client's limit separate")
    void separateClients() {
        RateLimiter limiter = new RateLimiter(client -> new TokenBucket(1, Duration.ofSeconds(1), clock));

        assertTrue(limiter.allow("ana"));
        assertFalse(limiter.allow("ana"));
        assertTrue(limiter.allow("bo"));
    }

    @Test
    @DisplayName("starts a fresh count when the next fixed window begins")
    void fixedWindowResets() {
        RateLimiter limiter = new RateLimiter(client -> new FixedWindow(2, Duration.ofMinutes(1), clock));
        limiter.allow("partner-acme");
        limiter.allow("partner-acme");
        assertFalse(limiter.allow("partner-acme"));

        clock.advance(Duration.ofMinutes(1));

        assertTrue(limiter.allow("partner-acme"));
    }
}
