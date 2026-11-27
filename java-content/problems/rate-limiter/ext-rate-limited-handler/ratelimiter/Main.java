package ratelimiter;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.BooleanSupplier;

/** Runs each part's main flow and prints what happens. */
public final class Main {
    private static final Duration ONE_SECOND = Duration.ofSeconds(1);
    private static final int THREADS = 8;
    private static final int REQUESTS_PER_THREAD = 100;
    private static final int PER_MINUTE = 50;

    private Main() {}

    public static void main(String[] args) throws InterruptedException {
        tokenBucket();
        clientLimits();
        manyThreads();
        protectedHandler();
    }

    private static void protectedHandler() {
        System.out.println();
        System.out.println("Extension: a handler behind a rate limit");
        LimitPolicy policy = LimitPolicy.tokenBucket(2, ONE_SECOND);
        RateLimiter limiter = new RateLimiter(policy, new DemoClock());
        RequestHandler prices = (client, item) -> item + " costs 450 cents";
        RequestHandler handler = new RateLimitedHandler(prices, limiter);
        for (int i = 0; i < 3; i++) {
            try {
                System.out.println(handler.handle("eve", "latte"));
            } catch (RateLimitExceededException e) {
                System.out.println("refused: " + e.getMessage());
            }
        }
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

    private static void clientLimits() {
        System.out.println();
        System.out.println("Part 2: a limit for each client");
        DemoClock clock = new DemoClock();
        Map<String, LimitPolicy> policies =
                Map.of(
                        "bo", LimitPolicy.fixedWindow(3, ONE_SECOND),
                        "cy", LimitPolicy.slidingWindow(3, ONE_SECOND));
        LimitPolicy byDefault = LimitPolicy.tokenBucket(2, ONE_SECOND);
        RateLimiter limiter = new RateLimiter(byDefault, policies, clock);
        clock.advance(Duration.ofMillis(900));
        report("ana, a token bucket of 2 (the default)", limiter, "ana", 3);
        report("bo, a fixed window of 3 per second, at 0.9 s", limiter, "bo", 3);
        report("cy, a sliding window of 3 per second, at 0.9 s", limiter, "cy", 3);
        clock.advance(Duration.ofMillis(100));
        report("at 1.0 s bo is in a new window", limiter, "bo", 3);
        report("at 1.0 s cy still counts the last second", limiter, "cy", 3);
    }

    private static void manyThreads() throws InterruptedException {
        System.out.println();
        System.out.println("Part 3: requests from many threads");
        LimitPolicy policy = LimitPolicy.fixedWindow(PER_MINUTE, Duration.ofMinutes(1));
        RateLimiter limiter = new RateLimiter(policy, new DemoClock());
        AtomicInteger allowed = new AtomicInteger();
        List<Thread> senders = new ArrayList<>();
        for (int t = 0; t < THREADS; t++) {
            senders.add(new Thread(() -> send(limiter, allowed)));
        }
        senders.forEach(Thread::start);
        for (Thread sender : senders) {
            sender.join();
        }
        String sent = THREADS + " threads sent " + REQUESTS_PER_THREAD + " requests each";
        System.out.println(sent + " for dee, on a fixed window of " + PER_MINUTE + " a minute:");
        System.out.println(allowed + " allowed");
    }

    private static void send(RateLimiter limiter, AtomicInteger allowed) {
        for (int i = 0; i < REQUESTS_PER_THREAD; i++) {
            if (limiter.allow("dee")) {
                allowed.incrementAndGet();
            }
        }
    }

    private static void report(String label, RateLimiter limiter, String client, int count) {
        System.out.println(label + ": " + attempts(() -> limiter.allow(client), count));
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
