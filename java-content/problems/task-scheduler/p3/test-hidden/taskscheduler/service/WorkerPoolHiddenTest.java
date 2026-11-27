package taskscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executor;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import taskscheduler.ManualClock;
import taskscheduler.model.Priority;
import taskscheduler.model.TaskStatus;
import taskscheduler.strategy.RetryPolicy;

@DisplayName("TaskScheduler: a worker pool, hidden cases")
class WorkerPoolHiddenTest {
    private static final Instant NINE_AM = Instant.parse("2026-03-02T09:00:00Z");
    private static final Duration ONE_MINUTE = Duration.ofMinutes(1);

    /** Every worker thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    private final ManualClock clock = new ManualClock(NINE_AM);
    private final CountDownLatch release = new CountDownLatch(1);
    private ExecutorService pool;
    private TrackingExecutor workers;

    @AfterEach
    void stopWorkers() throws InterruptedException {
        release.countDown();
        if (pool != null) {
            pool.shutdownNow();
            pool.awaitTermination(1, TimeUnit.SECONDS);
        }
        for (Thread thread : STARTED) {
            thread.join(1_000); // a pool's threads end just after the pool terminates
        }
    }

    @Tag("concurrency")
    @Test
    @DisplayName("cancelling a task while its retry is being planned stops the retry for good")
    void cancelWhileARetryIsPlanned() throws InterruptedException {
        GatedRetryPolicy policy = new GatedRetryPolicy();
        TaskScheduler scheduler = new TaskScheduler(clock, workers(2), policy);
        String id = scheduler.schedule("sync-orders", () -> {
            throw new IllegalStateException("the till is offline");
        }, Priority.NORMAL, Duration.ZERO);
        boolean cancelled;
        try {
            scheduler.runDue();
            await(policy.entered, "the failed task should be asking its retry policy");
            cancelled = scheduler.cancel(id);
        } finally {
            policy.open();
        }
        awaitQuiet();
        clock.advance(ONE_MINUTE);

        assertTrue(cancelled, "a task between attempts can still be cancelled");
        assertEquals(0, scheduler.runDue(), "the retry planned before the cancel must never run");
        assertEquals(TaskStatus.CANCELLED, scheduler.status(id));
        assertEquals(1, scheduler.attempts(id));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a task cancelled while it waits for a free worker never runs")
    void cancelWhileWaitingForAWorker() throws InterruptedException {
        TaskScheduler scheduler = new TaskScheduler(clock, workers(1), RetryPolicy.never());
        CountDownLatch blockerStarted = new CountDownLatch(1);
        AtomicBoolean secondRan = new AtomicBoolean();
        scheduler.schedule("blocker", () -> {
            blockerStarted.countDown();
            release.await(2, TimeUnit.SECONDS);
        }, Priority.HIGH, Duration.ZERO);
        String second = scheduler.schedule("second", () -> secondRan.set(true), Priority.LOW, Duration.ZERO);
        boolean cancelled;
        try {
            assertEquals(2, scheduler.runDue(), "both tasks go to the pool, and the second waits for the only worker");
            await(blockerStarted, "the blocker should hold the only worker");
            cancelled = scheduler.cancel(second);
        } finally {
            release.countDown();
        }
        awaitQuiet();

        assertTrue(cancelled);
        assertFalse(secondRan.get(), "a task cancelled before it started must never run");
        assertEquals(TaskStatus.CANCELLED, scheduler.status(second));
        assertEquals(0, scheduler.attempts(second));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a running task can schedule a follow-up from its worker thread")
    void followUpFromAWorker() throws InterruptedException {
        TaskScheduler scheduler = new TaskScheduler(clock, workers(2), RetryPolicy.never());
        AtomicReference<String> followUp = new AtomicReference<>();
        AtomicBoolean followUpRan = new AtomicBoolean();
        scheduler.schedule("close-day", () -> followUp.set(
                scheduler.schedule("email-summary", () -> followUpRan.set(true), Priority.NORMAL, ONE_MINUTE)),
                Priority.NORMAL, Duration.ZERO);

        scheduler.runDue();
        awaitQuiet();
        clock.advance(ONE_MINUTE);
        assertEquals(1, scheduler.runDue());
        awaitQuiet();

        assertEquals("T2", followUp.get());
        assertTrue(followUpRan.get());
        assertEquals(TaskStatus.SUCCEEDED, scheduler.status("T2"));
    }

    /** A fresh pool of daemon threads for this test, after checking that no earlier pool left any behind. */
    private TrackingExecutor workers(int count) {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Worker threads from an earlier run are still alive: does every task end once released?");
        }
        pool = Executors.newFixedThreadPool(count, work -> {
            Thread thread = new Thread(work);
            thread.setDaemon(true);
            STARTED.add(thread);
            return thread;
        });
        workers = new TrackingExecutor(pool);
        return workers;
    }

    private void awaitQuiet() throws InterruptedException {
        waitUntil(workers::quiet, "every task handed to the pool should finish");
    }

    private static void await(CountDownLatch latch, String message) throws InterruptedException {
        assertTrue(latch.await(2, TimeUnit.SECONDS), message);
    }

    private static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    /**
     * Answers "retry in a minute", but holds the worker inside the call until the test opens the gate.
     * A scheduler that does not check again after asking lets the cancel slip in between.
     */
    private static final class GatedRetryPolicy implements RetryPolicy {
        private final CountDownLatch entered = new CountDownLatch(1);
        private final CountDownLatch gate = new CountDownLatch(1);

        @Override
        public Optional<Duration> delayBeforeRetry(int failedAttempts, Exception failure) {
            entered.countDown();
            try {
                gate.await(2, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            return Optional.of(ONE_MINUTE);
        }

        void open() {
            gate.countDown();
        }
    }

    /** Passes work on to the pool and counts what has not finished, so a test can wait until all is quiet. */
    private static final class TrackingExecutor implements Executor {
        private final Executor pool;
        private final AtomicInteger unfinished = new AtomicInteger();

        TrackingExecutor(Executor pool) {
            this.pool = pool;
        }

        @Override
        public void execute(Runnable work) {
            unfinished.incrementAndGet();
            pool.execute(() -> {
                try {
                    work.run();
                } finally {
                    unfinished.decrementAndGet();
                }
            });
        }

        boolean quiet() {
            return unfinished.get() == 0;
        }
    }
}
