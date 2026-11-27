package ratelimiter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

/**
 * Each race holds a first request in the middle of its work: the clock it reads, or the policy
 * building its limiter, waits at a gate. A thread-safe limiter makes a second request from the
 * same client wait for the first one's lock; without a lock, the second runs straight through.
 */
@DisplayName("RateLimiter with several threads")
class ConcurrencyTest {
    private static final Instant NOW = Instant.parse("2026-01-05T09:00:00Z");
    private static final Duration ONE_MINUTE = Duration.ofMinutes(1);

    /** Every helper thread these tests have started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    @Tag("concurrency")
    @Test
    @DisplayName("two requests from one client take turns, so only one gets its last token")
    void lastTokenGoesToOneRequest() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GateClock clock = new GateClock();
        RateLimiter limiter = new RateLimiter(LimitPolicy.tokenBucket(2, ONE_MINUTE), clock);
        limiter.allow("ana");
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        AtomicInteger allowed = new AtomicInteger();
        clock.arm();
        Thread first = startDaemon(() -> count(limiter.allow("ana"), allowed), problems);
        Thread second = null;
        try {
            clock.awaitHeld();
            second = startDaemon(() -> count(limiter.allow("ana"), allowed), problems);
            assertWaitsFor(
                    second,
                    first,
                    "a second request from ana ran while the first was taking a token:"
                            + " guard each limiter with a lock, and read the clock inside it");
        } finally {
            clock.open();
            joinAll(first, second);
        }

        assertAllFinished(first, second);
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(1, allowed.get(), "ana had one token left, so only one request may pass");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a new client's first two requests share one limiter")
    void newClientGetsOneLimiter() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GatePolicy policy = new GatePolicy(LimitPolicy.tokenBucket(1, ONE_MINUTE));
        RateLimiter limiter = new RateLimiter(policy, Clock.fixed(NOW, ZoneOffset.UTC));
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        AtomicInteger allowed = new AtomicInteger();
        policy.arm();
        Thread first = startDaemon(() -> count(limiter.allow("ben"), allowed), problems);
        Thread second = null;
        try {
            policy.awaitHeld();
            second = startDaemon(() -> count(limiter.allow("ben"), allowed), problems);
            awaitFinishedOrWaiting(second, first);
        } finally {
            policy.open();
            joinAll(first, second);
        }

        assertAllFinished(first, second);
        assertEquals(
                List.of(),
                List.copyOf(problems),
                "a request failed: two threads changed the client map at once");
        assertEquals(
                1,
                allowed.get(),
                "ben's first two requests built two limiters, so both passed a limit of one");
    }

    static void count(boolean allowed, AtomicInteger counter) {
        if (allowed) {
            counter.incrementAndGet();
        }
    }

    /**
     * Fails at once, starting no threads, if threads from an earlier run are still stuck, so a
     * stuck lock strands one run's threads instead of piling up more on every repeated run.
     */
    static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Threads from an earlier run are still stuck in the limiter:"
                    + " does every lock get released?");
        }
    }

    /** Work for a helper thread; anything it throws is recorded as a problem. */
    interface Work {
        void run() throws Exception;
    }

    static Thread startDaemon(Work work, Queue<String> problems) {
        Thread thread =
                new Thread(
                        () -> {
                            try {
                                work.run();
                            } catch (Exception e) {
                                problems.add(e.toString());
                            }
                        });
        thread.setDaemon(true);
        STARTED.add(thread);
        thread.start();
        return thread;
    }

    /** Passes once the waiter waits for the holder's lock; fails if the waiter just finishes. */
    static void assertWaitsFor(Thread waiter, Thread holder, String message)
            throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!waitingForLockOf(waiter, holder)) {
            if (!waiter.isAlive()) {
                fail(message);
            }
            if (System.nanoTime() > deadline) {
                fail("the second request neither finished nor waited for the first one's lock");
            }
            Thread.sleep(1);
        }
    }

    /** Waits until the waiter has finished, or is waiting for the holder's lock. */
    static void awaitFinishedOrWaiting(Thread waiter, Thread holder) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (waiter.isAlive() && !waitingForLockOf(waiter, holder)) {
            if (System.nanoTime() > deadline) {
                fail("the second request neither finished nor waited for the first one's lock");
            }
            Thread.sleep(1);
        }
    }

    /**
     * True while the waiter is blocked on a lock the owner holds, or on one no single thread owns,
     * such as a read-write lock held for reading.
     */
    static boolean waitingForLockOf(Thread waiter, Thread owner) {
        ThreadInfo info = ManagementFactory.getThreadMXBean().getThreadInfo(waiter.getId());
        if (info == null || info.getLockInfo() == null) {
            return false;
        }
        return info.getLockOwnerId() == owner.getId() || info.getLockOwnerId() == -1;
    }

    /** Waits up to two seconds in all for the threads to end, so none outlives this run. */
    static void joinAll(Thread... threads) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread thread : threads) {
            if (thread != null) {
                long left = TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime());
                thread.join(Math.max(1, left));
            }
        }
    }

    static void assertAllFinished(Thread... threads) {
        for (Thread thread : threads) {
            assertFalse(
                    thread.isAlive(), "a request is stuck in the limiter: is every lock released?");
        }
    }

    /** One-shot gate: the first call after {@link #arm()} waits until the test opens it. */
    static final class Gate {
        private final AtomicBoolean armed = new AtomicBoolean();
        private final CountDownLatch held = new CountDownLatch(1);
        private final CountDownLatch gate = new CountDownLatch(1);

        void arm() {
            armed.set(true);
        }

        /** Holds the calling thread if the gate is armed; later calls pass straight through. */
        void pass() {
            if (!armed.compareAndSet(true, false)) {
                return;
            }
            held.countDown();
            try {
                gate.await(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }

        void awaitHeld() throws InterruptedException {
            if (!held.await(5, TimeUnit.SECONDS)) {
                fail("the first request never reached the gate");
            }
        }

        void open() {
            gate.countDown();
        }
    }

    /** A clock whose next reading, once armed, waits at a gate. */
    static final class GateClock extends Clock {
        private final Gate gate = new Gate();

        void arm() {
            gate.arm();
        }

        void awaitHeld() throws InterruptedException {
            gate.awaitHeld();
        }

        void open() {
            gate.open();
        }

        @Override
        public Instant instant() {
            gate.pass();
            return NOW;
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            throw new UnsupportedOperationException("the gate clock runs on UTC");
        }
    }

    /** A policy whose next limiter, once armed, waits at a gate before it is built. */
    static final class GatePolicy implements LimitPolicy {
        private final Gate gate = new Gate();
        private final LimitPolicy real;

        GatePolicy(LimitPolicy real) {
            this.real = real;
        }

        void arm() {
            gate.arm();
        }

        void awaitHeld() throws InterruptedException {
            gate.awaitHeld();
        }

        void open() {
            gate.open();
        }

        @Override
        public Limiter newLimiter(Clock clock) {
            gate.pass();
            return real.newLimiter(clock);
        }
    }
}
