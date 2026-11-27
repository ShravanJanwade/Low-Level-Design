package ratelimiter;

import java.time.Duration;
import java.time.Instant;

/** Part 2: per-client limits, with the algorithm chosen per client. */
public final class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-01-01T09:00:00Z"));
        RateLimiter limiter = new RateLimiter(client -> client.startsWith("partner-")
                ? new FixedWindow(3, Duration.ofMinutes(1), clock)
                : new TokenBucket(2, Duration.ofSeconds(1), clock));

        System.out.println("Part 2: each client gets its own limit");
        String[] requests = {"ana", "ana", "ana", "partner-acme", "partner-acme", "partner-acme", "partner-acme", "bo"};
        for (String client : requests) {
            System.out.println(client + ": " + outcome(limiter.allow(client)));
        }
    }

    private static String outcome(boolean allowed) {
        return allowed ? "allowed" : "rejected";
    }
}
