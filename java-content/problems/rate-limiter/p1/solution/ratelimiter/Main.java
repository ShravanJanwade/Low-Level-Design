package ratelimiter;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.function.BooleanSupplier;

/** Runs each part's main flow and prints what happens. */
public final class Main {
    private Main() {}

    public static void main(String[] args) {
        tokenBucket();
    }

    private static void tokenBucket() {
        System.out.println("Part 1: a token bucket for one client");
        DemoClock clock = new DemoClock();
        TokenBucket bucket = new TokenBucket(3, Duration.ofMillis(200), clock);
        System.out.println("capacity 3, one new token every 200 ms");
        System.out.println("a burst of four requests: " + attempts(bucket::tryAcquire, 4));
        clock.advance(Duration.ofMillis(200));
        System.out.println("200 ms later, two requests: " + attempts(bucket::tryAcquire, 2));
        clock.advance(Duration.ofSeconds(10));
        int held = bucket.availableTokens();
        System.out.println("10 s later the bucket holds " + held + ", its capacity");
    }

    /** Sends {@code count} requests and lists what happened to each. */
    private static String attempts(BooleanSupplier request, int count) {
        List<String> results = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            results.add(request.getAsBoolean() ? "allowed" : "rejected");
        }
        return String.join(", ", results);
    }

    /** A clock the demo moves by hand, so the output is the same on every run. */
    private static final class DemoClock extends Clock {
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
            throw new UnsupportedOperationException("the demo clock runs on UTC");
        }
    }
}
