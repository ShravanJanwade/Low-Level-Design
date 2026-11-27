package ratelimiter;

import java.time.Duration;
import java.time.Instant;

/** One client's requests through a token bucket: two tokens, and one comes back every second. */
public final class Main {
    private static final int CAPACITY = 2;
    private static final long REFILL_MILLIS = 1_000;

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.EPOCH);
        TokenBucket bucket = new TokenBucket(CAPACITY, REFILL_MILLIS, clock);
        long[] waitsMillis = {0, 0, 0, 999, 1, 1_500};
        long elapsed = 0;
        for (long wait : waitsMillis) {
            clock.advance(Duration.ofMillis(wait));
            elapsed += wait;
            System.out.println(elapsed + " ms: " + (bucket.tryAcquire() ? "allowed" : "rejected"));
        }
    }
}
