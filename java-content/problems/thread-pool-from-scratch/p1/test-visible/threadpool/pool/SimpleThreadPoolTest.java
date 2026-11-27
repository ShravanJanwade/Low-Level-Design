package threadpool.pool;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicIntegerArray;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import threadpool.exception.RejectedTaskException;
import threadpool.policy.AbortPolicy;
import threadpool.policy.CallerRunsPolicy;

/** Every test makes its workers with a factory it owns, and interrupts them all when it ends. */
@Timeout(10)
@DisplayName("SimpleThreadPool, part 1")
class SimpleThreadPoolTest {
    private final Workers workers = new Workers();

    @BeforeEach
    void noWorkersLeftOver() {
        Workers.failIfEarlierWorkersAreRunning();
    }

    @AfterEach
    void stopWorkers() throws InterruptedException {
        workers.stopAll();
    }

    @Test
    @DisplayName("the pool starts as many workers as asked, each made by the thread factory")
    void startsItsWorkers() {
        new SimpleThreadPool(3, new ArrayBlockingQueue<>(4), new AbortPolicy(), workers);

        assertEquals(3, workers.made().size(), "make each worker with threadFactory.newThread");
        for (Thread worker : workers.made()) {
            assertTrue(worker.isAlive(), worker.getName() + " was made but is not running");
        }
    }

    @Tag("concurrency")
    @Test
    @DisplayName("three workers run twenty tasks, and each task runs exactly once")
    void everyTaskRunsOnce() throws InterruptedException {
        SimpleThreadPool pool = new SimpleThreadPool(3, new ArrayBlockingQueue<>(20), new AbortPolicy(), workers);
        AtomicIntegerArray runs = new AtomicIntegerArray(20);
        CountDownLatch done = new CountDownLatch(20);

        for (int i = 0; i < 20; i++) {
            int task = i;
            pool.execute(() -> {
                runs.incrementAndGet(task);
                done.countDown();
            });
        }

        assertTrue(done.await(5, TimeUnit.SECONDS), "every queued task should run");
        for (int i = 0; i < 20; i++) {
            assertEquals(1, runs.get(i), "task " + i + " ran " + runs.get(i) + " times");
        }
    }

    @Test
    @DisplayName("tasks run on the pool's workers, never on the thread that calls execute")
    void tasksRunOnWorkers() throws InterruptedException {
        SimpleThreadPool pool = new SimpleThreadPool(2, new ArrayBlockingQueue<>(6), new AbortPolicy(), workers);
        Set<Thread> ranOn = ConcurrentHashMap.newKeySet();
        CountDownLatch done = new CountDownLatch(6);

        for (int i = 0; i < 6; i++) {
            pool.execute(() -> {
                ranOn.add(Thread.currentThread());
                done.countDown();
            });
        }

        assertTrue(done.await(5, TimeUnit.SECONDS), "every queued task should run");
        assertFalse(ranOn.contains(Thread.currentThread()), "execute should queue the task, not run it");
        assertTrue(workers.made().containsAll(ranOn), "every task should run on a worker the factory made");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two workers run two tasks at the same time")
    void workersRunInParallel() throws InterruptedException {
        SimpleThreadPool pool = new SimpleThreadPool(2, new ArrayBlockingQueue<>(4), new AbortPolicy(), workers);
        CountDownLatch bothRunning = new CountDownLatch(2);
        CountDownLatch finished = new CountDownLatch(2);

        for (int i = 0; i < 2; i++) {
            pool.execute(() -> {
                bothRunning.countDown();
                if (awaitQuietly(bothRunning)) {
                    finished.countDown();
                }
            });
        }

        assertTrue(
                finished.await(5, TimeUnit.SECONDS),
                "each task waits for the other, so they finish only if two workers run them at once");
    }

    @Test
    @DisplayName("with every worker busy and the queue full, AbortPolicy rejects the next task, and it never runs")
    void abortPolicyRejects() throws InterruptedException {
        SimpleThreadPool pool = new SimpleThreadPool(1, new ArrayBlockingQueue<>(2), new AbortPolicy(), workers);
        CountDownLatch release = new CountDownLatch(1);
        CountDownLatch queuedRan = new CountDownLatch(2);
        AtomicBoolean rejectedRan = new AtomicBoolean();
        try {
            occupyAWorker(pool, release);
            pool.execute(queuedRan::countDown);
            pool.execute(queuedRan::countDown);

            assertThrows(RejectedTaskException.class, () -> pool.execute(() -> rejectedRan.set(true)));
        } finally {
            release.countDown();
        }

        assertTrue(queuedRan.await(5, TimeUnit.SECONDS), "the two queued tasks should still run");
        CountDownLatch later = new CountDownLatch(1);
        pool.execute(later::countDown);
        assertTrue(later.await(5, TimeUnit.SECONDS), "a task queued later should run");
        assertFalse(rejectedRan.get(), "a rejected task must never run");
    }

    @Test
    @DisplayName("with every worker busy and the queue full, CallerRunsPolicy runs the next task on the thread that called execute")
    void callerRunsPolicyRunsOnCaller() throws InterruptedException {
        SimpleThreadPool pool = new SimpleThreadPool(1, new ArrayBlockingQueue<>(1), new CallerRunsPolicy(), workers);
        CountDownLatch release = new CountDownLatch(1);
        AtomicReference<Thread> ranOn = new AtomicReference<>();
        try {
            occupyAWorker(pool, release);
            pool.execute(() -> {});

            pool.execute(() -> ranOn.set(Thread.currentThread()));
        } finally {
            release.countDown();
        }

        assertSame(Thread.currentThread(), ranOn.get(), "the task should run on the caller, before execute returns");
    }

    @Test
    @DisplayName("a task that throws does not stop its worker, and the exception reaches the worker's uncaught-exception handler")
    void failingTaskKeepsWorker() throws InterruptedException {
        SimpleThreadPool pool = new SimpleThreadPool(1, new ArrayBlockingQueue<>(4), new AbortPolicy(), workers);
        RuntimeException boom = new IllegalStateException("boom");
        AtomicReference<Thread> first = new AtomicReference<>();
        AtomicReference<Thread> second = new AtomicReference<>();
        CountDownLatch secondRan = new CountDownLatch(1);

        pool.execute(() -> {
            first.set(Thread.currentThread());
            throw boom;
        });
        pool.execute(() -> {
            second.set(Thread.currentThread());
            secondRan.countDown();
        });

        assertTrue(secondRan.await(5, TimeUnit.SECONDS), "the worker died with the first task: catch what it throws");
        assertSame(first.get(), second.get(), "the one worker should run both tasks");
        assertEquals(List.of(boom), workers.uncaught(), "report the exception to the worker's uncaught-exception handler");
    }

    @Test
    @DisplayName("an idle worker that is interrupted stops")
    void interruptedWorkerStops() throws InterruptedException {
        new SimpleThreadPool(1, new ArrayBlockingQueue<>(4), new AbortPolicy(), workers);
        Thread worker = workers.made().get(0);

        worker.interrupt();
        worker.join(2_000);

        assertFalse(worker.isAlive(), "a worker interrupted while it waits for a task should stop");
    }

    /** Gives a worker a task that holds it until the test opens {@code release}; returns once it runs. */
    static void occupyAWorker(SimpleThreadPool pool, CountDownLatch release) throws InterruptedException {
        CountDownLatch running = new CountDownLatch(1);
        pool.execute(() -> {
            running.countDown();
            awaitQuietly(release);
        });
        assertTrue(running.await(5, TimeUnit.SECONDS), "a free worker should start the task");
    }

    /** Waits up to five seconds for the latch; an interrupt ends the wait and stays set for the worker. */
    static boolean awaitQuietly(CountDownLatch latch) {
        try {
            return latch.await(5, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        }
    }

    /** The pool's thread factory in these tests: daemon workers it remembers, so each test can stop them. */
    static final class Workers implements ThreadFactory {
        /** Every worker any test in this class has made, in every run so far. */
        private static final Set<Thread> EVERY_WORKER = ConcurrentHashMap.newKeySet();

        private final List<Thread> made = new CopyOnWriteArrayList<>();
        private final Queue<Throwable> uncaught = new ConcurrentLinkedQueue<>();

        @Override
        public Thread newThread(Runnable work) {
            Thread worker = new Thread(work, "test-worker-" + (made.size() + 1));
            worker.setDaemon(true);
            worker.setUncaughtExceptionHandler((thread, failure) -> uncaught.add(failure));
            made.add(worker);
            EVERY_WORKER.add(worker);
            return worker;
        }

        List<Thread> made() {
            return List.copyOf(made);
        }

        List<Throwable> uncaught() {
            return List.copyOf(uncaught);
        }

        /** Interrupts every worker this factory made, then waits up to two seconds in all for them to stop. */
        void stopAll() throws InterruptedException {
            made.forEach(Thread::interrupt);
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            for (Thread worker : made) {
                worker.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
                assertFalse(worker.isAlive(), worker.getName() + " kept running after it was interrupted");
            }
        }

        /** Fails at once, before the test starts a thread, if workers from an earlier test are still running. */
        static void failIfEarlierWorkersAreRunning() {
            EVERY_WORKER.removeIf(worker -> !worker.isAlive());
            if (!EVERY_WORKER.isEmpty()) {
                fail("Workers from an earlier test are still running: an interrupted worker must stop");
            }
        }
    }
}
