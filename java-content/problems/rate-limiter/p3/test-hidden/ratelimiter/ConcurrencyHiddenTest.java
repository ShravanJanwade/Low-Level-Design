package ratelimiter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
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
 * More races of the same kind, for the two window algorithms, and a check that one client's
 * request never waits for another client's.
 */
@DisplayName("RateLimiter with several threads, hidden cases")
class ConcurrencyHiddenTest {
    private static final Instant NOW = Instant.parse("2026-01-05T09:00:00Z");
    private static final Duration ONE_MINUTE = Duration.ofMinutes(1);

    /** Every helper thread these tests have started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    @Tag("concurrency")
    @Test
    @DisplayName("two fixed window requests from one client take turns")
    void fixedWindowRequestsTakeTurns() throws InterruptedException {
        raceForTheLastRequest(LimitPolicy.fixedWindow(2, ONE_MINUTE));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two sliding window requests from one client take turns")
    void slidingWindowRequestsTakeTurns() throws InterruptedException {
        raceForTheLastRequest(LimitPolicy.slidingWindow(2, ONE_MINUTE));
    }

    @Test
    @DisplayName("another client's request never waits while one client's is in progress")
    void otherClientsNeverWait() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GateClock clock = new GateClock();
        RateLimiter limiter = new RateLimiter(LimitPolicy.tokenBucket(5, ONE_MINUTE), clock);
        limiter.allow("ana");
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        AtomicInteger benAllowed = new AtomicInteger();
        clock.arm();
        Thread ana = startDaemon(() -> limiter.allow("ana"), problems);
        Thread ben = null;
        try {
            clock.awaitHeld();
            ben = startDaemon(() -> count(limiter.allow("ben"), benAllowed), problems);
            assertFinishesWithoutWaitingFor(ben, ana);
        } finally {
            clock.open();
            joinAll(ana, ben);
        }

        assertAllFinished(ana, ben);
        assertEquals(List.of(), List.copyOf(problems));
        assertTrue(benAllowed.get() == 1, "ben's first request should pass");
    }

    /** Leaves one request of room for a client, then races two requests for it. */
    private static void raceForTheLastRequest(LimitPolicy policy) throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GateClock clock = new GateClock();
        RateLimiter limiter = new RateLimiter(policy, clock);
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
                    "a second request from ana ran while the first was being counted:"
                            + " guard each limiter with a lock, and read the clock inside it");
        } finally {
            clock.open();
            joinAll(first, second);
        }

        assertAllFinished(first, second);
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(1, allowed.get(), "ana had room for one more request, so only one may pass");
    }

    private static void count(boolean allowed, AtomicInteger counter) {
        if (allowed) {
            counter.incrementAndGet();
        }
    }

    /** Fails at once, starting no threads, if threads from an earlier run are still stuck. */
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Threads from an earlier run are still stuck in the limiter:"
                    + " does every lock get released?");
        }
    }

    /** Work for a helper thread; anything it throws is recorded as a problem. */
    private interface Work {
        void run() throws Exception;
    }

    private static Thread startDaemon(Work work, Queue<String> problems) {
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
    private static void assertWaitsFor(Thread waiter, Thread holder, String message)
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

    /** Passes once the other thread finishes; fails if it waits for the holder's lock. */
    private static void assertFinishesWithoutWaitingFor(Thread other, Thread holder)
            throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (other.isAlive()) {
            if (waitingForLockOf(other, holder)) {
                fail("ben's request waited for ana's:"
                        + " give each client's limiter a lock of its own");
            }
            if (System.nanoTime() > deadline) {
                fail("ben's request never finished");
            }
            Thread.sleep(1);
        }
    }

    /**
     * True while the waiter is blocked on a lock the owner holds, or on one no single thread owns,
     * such as a read-write lock held for reading.
     */
    private static boolean waitingForLockOf(Thread waiter, Thread owner) {
        ThreadInfo info = ManagementFactory.getThreadMXBean().getThreadInfo(waiter.getId());
        if (info == null || info.getLockInfo() == null) {
            return false;
        }
        return info.getLockOwnerId() == owner.getId() || info.getLockOwnerId() == -1;
    }

    /** Waits up to two seconds in all for the threads to end, so none outlives this run. */
    private static void joinAll(Thread... threads) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread thread : threads) {
            if (thread != null) {
                long left = TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime());
                thread.join(Math.max(1, left));
            }
        }
    }

    private static void assertAllFinished(Thread... threads) {
        for (Thread thread : threads) {
            assertFalse(
                    thread.isAlive(), "a request is stuck in the limiter: is every lock released?");
        }
    }

    /** A clock whose next reading, once armed, waits until the test opens the gate. */
    private static final class GateClock extends Clock {
        private final AtomicBoolean armed = new AtomicBoolean();
        private final CountDownLatch held = new CountDownLatch(1);
        private final CountDownLatch gate = new CountDownLatch(1);

        void arm() {
            armed.set(true);
        }

        void awaitHeld() throws InterruptedException {
            if (!held.await(5, TimeUnit.SECONDS)) {
                fail("the first request never read the clock");
            }
        }

        void open() {
            gate.countDown();
        }

        @Override
        public Instant instant() {
            if (armed.compareAndSet(true, false)) {
                held.countDown();
                try {
                    gate.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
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
}
