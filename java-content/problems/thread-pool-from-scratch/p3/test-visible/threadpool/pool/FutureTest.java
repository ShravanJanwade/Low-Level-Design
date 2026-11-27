package threadpool.pool;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.CancellationException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Future;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import threadpool.policy.AbortPolicy;

/** Each race parks threads inside get() while a task waits at a latch, then lets the task finish. */
@Timeout(10)
@DisplayName("SimpleThreadPool futures, part 2")
class FutureTest {
    private final Threads threads = new Threads();

    @BeforeEach
    void noThreadsLeftOver() {
        Threads.failIfEarlierThreadsAreRunning();
    }

    @AfterEach
    void stopThreads() throws InterruptedException {
        threads.stopWorkers();
    }

    @Test
    @DisplayName("submit returns a future whose get() gives the task's result")
    void getReturnsTheResult() throws Exception {
        SimpleThreadPool pool = pool(2);

        Future<Integer> answer = pool.submit(() -> 6 * 7);

        assertEquals(42, answer.get(5, TimeUnit.SECONDS));
        assertTrue(answer.isDone());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("get() waits while the task runs, then returns its result")
    void getWaitsForTheTask() throws Exception {
        SimpleThreadPool pool = pool(1);
        CountDownLatch release = new CountDownLatch(1);
        Future<String> slow = pool.submit(() -> {
            awaitQuietly(release);
            return "done";
        });
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        Queue<String> results = new ConcurrentLinkedQueue<>();
        AtomicBoolean asking = new AtomicBoolean();
        Thread waiter;
        try {
            waiter = threads.startHelper(() -> {
                asking.set(true);
                results.add(slow.get());
            }, problems);
            waitUntil(() -> (asking.get() && parked(waiter)) || !waiter.isAlive(),
                    "the waiting thread should wait inside get() while the task runs");
            assertEquals(List.of(), List.copyOf(results), "get() returned before the task finished");
        } finally {
            release.countDown();
        }

        threads.joinHelpers(List.of(waiter));
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(List.of("done"), List.copyOf(results));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("every thread waiting in get() wakes up when the task finishes")
    void everyWaiterWakes() throws Exception {
        SimpleThreadPool pool = pool(1);
        CountDownLatch release = new CountDownLatch(1);
        Future<String> slow = pool.submit(() -> {
            awaitQuietly(release);
            return "done";
        });
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        Queue<String> results = new ConcurrentLinkedQueue<>();
        List<AtomicBoolean> asking = List.of(new AtomicBoolean(), new AtomicBoolean(), new AtomicBoolean());
        List<Thread> waiters = new ArrayList<>();
        try {
            for (AtomicBoolean asked : asking) {
                waiters.add(threads.startHelper(() -> {
                    asked.set(true);
                    results.add(slow.get());
                }, problems));
            }
            waitUntil(() -> allWaiting(waiters, asking), "all three threads should wait inside get()");
        } finally {
            release.countDown();
        }

        threads.joinHelpers(waiters);
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(List.of("done", "done", "done"), List.copyOf(results));
    }

    @Test
    @DisplayName("a task that throws makes get() throw ExecutionException with the task's exception as its cause")
    void failureBecomesExecutionException() throws InterruptedException {
        SimpleThreadPool pool = pool(1);
        IllegalStateException boom = new IllegalStateException("boom");

        Future<String> failing = pool.submit(() -> {
            throw boom;
        });

        ExecutionException thrown = assertThrows(ExecutionException.class, () -> failing.get(5, TimeUnit.SECONDS));
        assertSame(boom, thrown.getCause());
        assertTrue(failing.isDone(), "a failed task is done");
    }

    @Test
    @DisplayName("get with a timeout throws TimeoutException while the task is still running")
    void getTimesOut() throws InterruptedException {
        SimpleThreadPool pool = pool(1);
        CountDownLatch release = new CountDownLatch(1);
        try {
            Future<String> slow = pool.submit(() -> {
                awaitQuietly(release);
                return "done";
            });

            assertThrows(TimeoutException.class, () -> slow.get(20, TimeUnit.MILLISECONDS));
            assertFalse(slow.isDone(), "the task is still running");
        } finally {
            release.countDown();
        }
    }

    @Test
    @DisplayName("a task cancelled while it waits in the queue never runs, and get() throws CancellationException")
    void cancelWhileQueued() throws Exception {
        SimpleThreadPool pool = pool(1);
        CountDownLatch release = new CountDownLatch(1);
        AtomicBoolean ran = new AtomicBoolean();
        Future<String> queued;
        try {
            occupyAWorker(pool, release);
            queued = pool.submit(() -> {
                ran.set(true);
                return "ran";
            });

            assertTrue(queued.cancel(false), "a task that has not started can be cancelled");
        } finally {
            release.countDown();
        }

        assertEquals("later", pool.submit(() -> "later").get(5, TimeUnit.SECONDS));
        assertFalse(ran.get(), "a cancelled task must never run");
        assertTrue(queued.isCancelled());
        assertTrue(queued.isDone(), "a cancelled task is done");
        assertThrows(CancellationException.class, queued::get);
    }

    @Test
    @DisplayName("cancel returns false once a worker has started the task, and the task still finishes")
    void cancelTooLate() throws Exception {
        SimpleThreadPool pool = pool(1);
        CountDownLatch running = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        Future<String> started;
        try {
            started = pool.submit(() -> {
                running.countDown();
                awaitQuietly(release);
                return "finished";
            });
            assertTrue(running.await(5, TimeUnit.SECONDS), "a free worker should start the task");

            assertFalse(started.cancel(true), "a task that has started cannot be cancelled");
        } finally {
            release.countDown();
        }

        assertEquals("finished", started.get(5, TimeUnit.SECONDS));
        assertFalse(started.isCancelled());
    }

    private SimpleThreadPool pool(int workerCount) {
        return new SimpleThreadPool(workerCount, new ArrayBlockingQueue<>(8), new AbortPolicy(), threads);
    }

    private static boolean allWaiting(List<Thread> waiters, List<AtomicBoolean> asking) {
        for (int i = 0; i < waiters.size(); i++) {
            Thread waiter = waiters.get(i);
            if (waiter.isAlive() && !(asking.get(i).get() && parked(waiter))) {
                return false;
            }
        }
        return true;
    }

    static void occupyAWorker(SimpleThreadPool pool, CountDownLatch release) throws InterruptedException {
        CountDownLatch running = new CountDownLatch(1);
        pool.execute(() -> {
            running.countDown();
            awaitQuietly(release);
        });
        assertTrue(running.await(5, TimeUnit.SECONDS), "a free worker should start the task");
    }

    static boolean awaitQuietly(CountDownLatch latch) {
        try {
            return latch.await(5, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        }
    }

    /** True while the thread is parked: waiting, timed waiting, or blocked on a monitor. */
    static boolean parked(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.WAITING
                || state == Thread.State.TIMED_WAITING
                || state == Thread.State.BLOCKED;
    }

    static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    /** Work for a helper thread; anything it throws is recorded as a problem. */
    interface Work {
        void run() throws Exception;
    }

    /** Makes daemon workers and helper threads, remembers them all, and stops the workers after each test. */
    static final class Threads implements ThreadFactory {
        /** Every thread any test in this class has started, in every run so far. */
        private static final Set<Thread> EVERY_THREAD = ConcurrentHashMap.newKeySet();

        private final List<Thread> workers = new CopyOnWriteArrayList<>();

        @Override
        public Thread newThread(Runnable work) {
            Thread worker = new Thread(work, "future-worker-" + (workers.size() + 1));
            worker.setDaemon(true);
            worker.setUncaughtExceptionHandler((thread, failure) -> { });
            workers.add(worker);
            EVERY_THREAD.add(worker);
            return worker;
        }

        Thread startHelper(Work work, Queue<String> problems) {
            Thread helper = new Thread(() -> {
                try {
                    work.run();
                } catch (Exception e) {
                    problems.add(e.toString());
                }
            });
            helper.setDaemon(true);
            EVERY_THREAD.add(helper);
            helper.start();
            return helper;
        }

        /** Waits up to two seconds in all for the helpers; a helper still inside get() fails the test. */
        void joinHelpers(List<Thread> helpers) throws InterruptedException {
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            for (Thread helper : helpers) {
                helper.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
                assertFalse(helper.isAlive(), "a thread waiting in get() never woke up after the task finished");
            }
        }

        void stopWorkers() throws InterruptedException {
            workers.forEach(Thread::interrupt);
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            for (Thread worker : workers) {
                worker.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
                assertFalse(worker.isAlive(), worker.getName() + " kept running after it was interrupted");
            }
        }

        /** Fails at once, before the test starts a thread, if threads from an earlier test are still running. */
        static void failIfEarlierThreadsAreRunning() {
            EVERY_THREAD.removeIf(thread -> !thread.isAlive());
            if (!EVERY_THREAD.isEmpty()) {
                fail("Threads from an earlier test are still running: is a thread stuck in get(),"
                        + " or a worker that ignores interrupts?");
            }
        }
    }
}
