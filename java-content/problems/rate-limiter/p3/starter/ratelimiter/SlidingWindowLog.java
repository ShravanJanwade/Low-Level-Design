package ratelimiter;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;

/**
 * Allows up to {@code limit} requests in any window of time, wherever it starts, by remembering
 * when each recent request was let through.
 */
final class SlidingWindowLog implements Limiter {
    private final int limit;
    private final Duration window;
    private final Clock clock;
    private final Deque<Instant> allowed = new ArrayDeque<>();

    SlidingWindowLog(int limit, Duration window, Clock clock) {
        this.limit = limit;
        this.window = Objects.requireNonNull(window, "window");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    @Override
    public boolean tryAcquire() {
        Instant now = notBeforeLast(clock.instant());
        Instant cutoff = now.minus(window);
        while (!allowed.isEmpty() && !allowed.peekFirst().isAfter(cutoff)) {
            allowed.pollFirst();
        }
        if (allowed.size() == limit) {
            return false;
        }
        allowed.addLast(now);
        return true;
    }

    /** A clock that steps back is treated as standing still, so the log stays in time order. */
    private Instant notBeforeLast(Instant reading) {
        Instant last = allowed.peekLast();
        return last != null && reading.isBefore(last) ? last : reading;
    }
}
