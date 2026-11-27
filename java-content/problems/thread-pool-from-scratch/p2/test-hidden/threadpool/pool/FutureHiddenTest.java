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
import java.util.concurrent.CancellationException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Future;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import threadpool.exception.RejectedTaskException;
import threadpool.policy.AbortPolicy;
import threadpool.policy.CallerRunsPolicy;
import threadpool.policy.RejectionPolicy;

@Timeout(10)
@DisplayName("SimpleThreadPool futures, part 2, hidden cases")
class FutureHiddenTest {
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
    @DisplayName("submit rejects a null task")
    void rejectsNullTask() {
        SimpleThreadPool pool = pool(1, new AbortPolicy());

        assertThrows(NullPointerException.class, () -> pool.submit(null));
    }

    @Test
    @DisplayName("get with a timeout returns the result when the task finishes in time")
    void timedGetReturns() throws Exception {
        SimpleThreadPool pool = pool(1, new AbortPolicy());

        Future<String> quick = pool.submit(() -> "quick");

        assertEquals("quick", quick.get(5, TimeUnit.SECONDS));
    }

    @Test
    @DisplayName("isDone and isCancelled report a queued task, then a finished one")
    void progressFlags() throws Exception {
        SimpleThreadPool pool = pool(1, new AbortPolicy());
        CountDownLatch release = new CountDownLatch(1);
        Future<String> queued;
        try {
            occupyAWorker(pool, release);
            queued = pool.submit(() -> "ran");

            assertFalse(queued.isDone(), "a queued task is not done");
            assertFalse(queued.isCancelled());
        } finally {
            release.countDown();
        }

        assertEquals("ran", queued.get(5, TimeUnit.SECONDS));
        assertTrue(queued.isDone());
        assertFalse(queued.isCancelled());
    }

    @Test
    @DisplayName("cancelling a finished task returns false, and get() still returns its result")
    void cancelAfterFinish() throws Exception {
        SimpleThreadPool pool = pool(1, new AbortPolicy());
        Future<String> finished = pool.submit(() -> "kept");
        assertEquals("kept", finished.get(5, TimeUnit.SECONDS));

        assertFalse(finished.cancel(true));
        assertEquals("kept", finished.get());
    }

    @Test
    @DisplayName("a second cancel returns false")
    void cancelTwice() throws InterruptedException {
        SimpleThreadPool pool = pool(1, new AbortPolicy());
        CountDownLatch release = new CountDownLatch(1);
        try {
            occupyAWorker(pool, release);
            Future<String> queued = pool.submit(() -> "ran");

            assertTrue(queued.cancel(false));
            assertFalse(queued.cancel(false), "a future can be cancelled only once");
        } finally {
            release.countDown();
        }
    }

    @Test
    @DisplayName("with CallerRunsPolicy, a submit to a full pool runs the task on the caller and returns a finished future")
    void callerRunsSubmit() throws Exception {
        SimpleThreadPool pool = pool(1, new CallerRunsPolicy(), 1);
        CountDownLatch release = new CountDownLatch(1);
        AtomicReference<Thread> ranOn = new AtomicReference<>();
        Future<String> overflow;
        try {
            occupyAWorker(pool, release);
            pool.execute(() -> {});

            overflow = pool.submit(() -> {
                ranOn.set(Thread.currentThread());
                return "on the caller";
            });

            assertTrue(overflow.isDone(), "the caller ran the task before submit returned");
        } finally {
            release.countDown();
        }
        assertSame(Thread.currentThread(), ranOn.get());
        assertEquals("on the caller", overflow.get());
    }

    @Test
    @DisplayName("with AbortPolicy, a submit to a full pool throws RejectedTaskException, and the task never runs")
    void abortSubmit() throws Exception {
        SimpleThreadPool pool = pool(1, new AbortPolicy(), 1);
        CountDownLatch release = new CountDownLatch(1);
        AtomicBoolean ran = new AtomicBoolean();
        try {
            occupyAWorker(pool, release);
            pool.execute(() -> {});

            assertThrows(RejectedTaskException.class, () -> pool.submit(() -> {
                ran.set(true);
                return "ran";
            }));
        } finally {
            release.countDown();
        }
        assertEquals("later", submitWhenRoom(pool).get(5, TimeUnit.SECONDS));
        assertFalse(ran.get(), "a rejected task must never run");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("cancelling a queued task wakes a thread already waiting in its get()")
    void cancelWakesWaiter() throws Exception {
        SimpleThreadPool pool = pool(1, new AbortPolicy());
        CountDownLatch release = new CountDownLatch(1);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        AtomicReference<Throwable> seen = new AtomicReference<>();
        AtomicBoolean asking = new AtomicBoolean();
        Thread waiter;
        try {
            occupyAWorker(pool, release);
            Future<String> queued = pool.submit(() -> "ran");
            waiter = threads.startHelper(() -> {
                asking.set(true);
                try {
                    queued.get();
                } catch (CancellationException e) {
                    seen.set(e);
                }
            }, problems);
            waitUntil(() -> (asking.get() && parked(waiter)) || !waiter.isAlive(),
                    "the waiting thread should wait inside get() while the task is queued");

            assertTrue(queued.cancel(false));
            threads.joinHelpers(List.of(waiter));
        } finally {
            release.countDown();
        }

        assertEquals(List.of(), List.copyOf(problems));
        assertTrue(seen.get() instanceof CancellationException, "get() should throw CancellationException");
    }

    private SimpleThreadPool pool(int workerCount, RejectionPolicy policy) {
        return pool(workerCount, policy, 8);
    }

    private SimpleThreadPool pool(int workerCount, RejectionPolicy policy, int capacity) {
        return new SimpleThreadPool(workerCount, new ArrayBlockingQueue<>(capacity), policy, threads);
    }

    /** Submits a task once the queue has room again, retrying for up to five seconds. */
    private static Future<String> submitWhenRoom(SimpleThreadPool pool) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (true) {
            try {
                return pool.submit(() -> "later");
            } catch (RejectedTaskException full) {
                if (System.nanoTime() > deadline) {
                    throw full;
                }
                Thread.sleep(1);
            }
        }
    }

    private static void occupyAWorker(SimpleThreadPool pool, CountDownLatch release) throws InterruptedException {
        CountDownLatch running = new CountDownLatch(1);
        pool.execute(() -> {
            running.countDown();
            awaitQuietly(release);
        });
        assertTrue(running.await(5, TimeUnit.SECONDS), "a free worker should start the task");
    }

    private static boolean awaitQuietly(CountDownLatch latch) {
        try {
            return latch.await(5, TimeUnit.SECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return false;
        }
    }

    private static boolean parked(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.WAITING
                || state == Thread.State.TIMED_WAITING
                || state == Thread.State.BLOCKED;
    }

    private static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    private interface Work {
        void run() throws Exception;
    }

    /** Makes daemon workers and helper threads, remembers them all, and stops the workers after each test. */
    private static final class Threads implements ThreadFactory {
        private static final Set<Thread> EVERY_THREAD = ConcurrentHashMap.newKeySet();

        private final List<Thread> workers = new CopyOnWriteArrayList<>();

        @Override
        public Thread newThread(Runnable work) {
            Thread worker = new Thread(work, "hidden-future-worker-" + (workers.size() + 1));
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

        void joinHelpers(List<Thread> helpers) throws InterruptedException {
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            for (Thread helper : helpers) {
                helper.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
                assertFalse(helper.isAlive(), "a thread waiting in get() never woke up");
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

        static void failIfEarlierThreadsAreRunning() {
            EVERY_THREAD.removeIf(thread -> !thread.isAlive());
            if (!EVERY_THREAD.isEmpty()) {
                fail("Threads from an earlier test are still running: is a thread stuck in get(),"
                        + " or a worker that ignores interrupts?");
            }
        }
    }
}
