package ratelimiter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("RateLimitedHandler")
class RateLimitedHandlerTest {
    private static final Clock CLOCK =
            Clock.fixed(Instant.parse("2026-01-05T09:00:00Z"), ZoneOffset.UTC);

    @Test
    @DisplayName("an allowed request reaches the real handler")
    void allowedRequestGoesThrough() {
        RateLimiter limiter =
                new RateLimiter(LimitPolicy.fixedWindow(1, Duration.ofMinutes(1)), CLOCK);
        RequestHandler handler =
                new RateLimitedHandler((client, request) -> "ok " + request, limiter);

        assertEquals("ok latte", handler.handle("ana", "latte"));
    }

    @Test
    @DisplayName("a request over the limit never reaches the real handler")
    void refusedRequestStopsAtTheProxy() {
        AtomicInteger reached = new AtomicInteger();
        RateLimiter limiter =
                new RateLimiter(LimitPolicy.fixedWindow(1, Duration.ofMinutes(1)), CLOCK);
        RequestHandler handler =
                new RateLimitedHandler(
                        (client, request) -> "ok " + reached.incrementAndGet(), limiter);
        handler.handle("ana", "latte");

        assertThrows(RateLimitExceededException.class, () -> handler.handle("ana", "latte"));
        assertEquals(1, reached.get());
    }
}
