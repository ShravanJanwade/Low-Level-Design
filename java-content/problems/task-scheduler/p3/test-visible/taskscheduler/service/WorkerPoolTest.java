package taskscheduler.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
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
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import taskscheduler.ManualClock;
import taskscheduler.model.Priority;
import taskscheduler.model.Task;
import taskscheduler.model.TaskStatus;
import taskscheduler.strategy.RetryPolicy;

@DisplayName("TaskScheduler: a worker pool")
class WorkerPoolTest {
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
    @DisplayName("two workers run two due tasks at the same moment")
    void twoTasksAtOnce() throws InterruptedException {
        TaskScheduler scheduler = new TaskScheduler(clock, workers(2), RetryPolicy.never());
        CountDownLatch bothRunning = new CountDownLatch(2);
        AtomicInteger together = new AtomicInteger();
        Task meet = () -> {
            bothRunning.countDown();
            if (bothRunning.await(1, TimeUnit.SECONDS)) {
                together.incrementAndGet();
            }
        };
        scheduler.schedule("count-till", meet, Priority.NORMAL, Duration.ZERO);
        scheduler.schedule("count-safe", meet, Priority.NORMAL, Duration.ZERO);

        assertEquals(2, scheduler.runDue());
        awaitQuiet();

        assertEquals(2, together.get(), "both tasks should be running at the same moment, one on each worker");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a recurring task never runs twice at once, even when its next run falls due mid-run")
    void recurringRunsNeverOverlap() throws InterruptedException {
        TaskScheduler scheduler = new TaskScheduler(clock, workers(2), RetryPolicy.never());
        AtomicInteger inside = new AtomicInteger();
        AtomicInteger most = new AtomicInteger();
        CountDownLatch firstRunStarted = new CountDownLatch(1);
        String id = scheduler.scheduleRecurring("sync-orders", () -> {
            most.accumulateAndGet(inside.incrementAndGet(), Math::max);
            firstRunStarted.countDown();
            try {
                release.await(2, TimeUnit.SECONDS);
            } finally {
                inside.decrementAndGet();
            }
        }, Priority.NORMAL, Duration.ZERO, ONE_MINUTE);
        int whileRunning;
        try {
            assertEquals(1, scheduler.runDue());
            await(firstRunStarted, "the first run should start on a worker");
            clock.advance(ONE_MINUTE);
            whileRunning = scheduler.runDue();
        } finally {
            release.countDown();
        }
        awaitQuiet();

        assertEquals(0, whileRunning, "the next run may not start while the first one is still running");
        assertEquals(1, most.get(), "two runs of the same task overlapped");
        assertEquals(Optional.of(NINE_AM.plus(Duration.ofMinutes(2))), scheduler.nextDueTime());
        assertEquals(TaskStatus.SCHEDULED, scheduler.status(id));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("cancelling a running task interrupts it, and it is never retried")
    void cancelInterruptsARunningTask() throws InterruptedException {
        TaskScheduler scheduler = new TaskScheduler(clock, workers(2), (failures, failure) -> Optional.of(ONE_MINUTE));
        CountDownLatch started = new CountDownLatch(1);
        CountDownLatch interrupted = new CountDownLatch(1);
        String id = scheduler.schedule("year-end-report", () -> {
            started.countDown();
            try {
                release.await(2, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                interrupted.countDown();
                throw e;
            }
        }, Priority.NORMAL, Duration.ZERO);
        scheduler.runDue();
        await(started, "the task should start on a worker");

        assertTrue(scheduler.cancel(id), "a running task can be cancelled");

        assertTrue(interrupted.await(1, TimeUnit.SECONDS), "cancel should interrupt the thread running the task");
        awaitQuiet();
        clock.advance(Duration.ofMinutes(5));
        assertEquals(0, scheduler.runDue(), "a cancelled task is never retried");
        assertEquals(TaskStatus.CANCELLED, scheduler.status(id));
        assertEquals(1, scheduler.attempts(id));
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
