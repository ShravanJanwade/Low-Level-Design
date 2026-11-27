package ratelimiter;

import java.time.Duration;
import java.time.Instant;

/** Part 1: one client, one token bucket. */
public final class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-01-01T09:00:00Z"));
        TokenBucket bucket = new TokenBucket(2, Duration.ofSeconds(1), clock);

        System.out.println("Part 1: one client, 2 tokens, 1 token back per second");
        for (int request = 1; request <= 3; request++) {
            System.out.println("request " + request + ": " + outcome(bucket.tryAcquire()));
        }
        clock.advance(Duration.ofSeconds(1));
        System.out.println("after 1 second: " + outcome(bucket.tryAcquire()));
    }

    private static String outcome(boolean allowed) {
        return allowed ? "allowed" : "rejected";
    }
}
