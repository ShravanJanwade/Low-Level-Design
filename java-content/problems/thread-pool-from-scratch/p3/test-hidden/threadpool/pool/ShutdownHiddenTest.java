package threadpool.pool;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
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

@Timeout(10)
@DisplayName("SimpleThreadPool shutdown, part 3, hidden cases")
class ShutdownHiddenTest {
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
    @DisplayName("calling shutdown twice does no harm")
    void shutdownTwice() throws InterruptedException {
        SimpleThreadPool pool = pool(2);

        pool.shutdown();
        pool.shutdown();

        assertTrue(pool.awaitTermination(5, TimeUnit.SECONDS));
        assertTrue(pool.isTerminated());
    }

    @Test
    @DisplayName("shutdownNow after shutdown still returns the tasks waiting in the queue")
    void shutdownNowAfterShutdown() throws InterruptedException {
        SimpleThreadPool pool = pool(1);
        CountDownLatch release = new CountDownLatch(1);
        Runnable queued = () -> {};
        List<Runnable> neverRan;
        try {
            occupyAWorker(pool, release);
            pool.execute(queued);
            pool.shutdown();

            neverRan = pool.shutdownNow();
        } finally {
            release.countDown();
        }

        assertEquals(List.of(queued), neverRan);
        assertTrue(pool.awaitTermination(5, TimeUnit.SECONDS));
    }

    @Test
    @DisplayName("shutdownNow on an idle pool returns no tasks and stops every worker")
    void shutdownNowIdle() throws InterruptedException {
        SimpleThreadPool pool = pool(3);

        List<Runnable> neverRan = pool.shutdownNow();

        assertEquals(List.of(), neverRan);
        assertTrue(pool.awaitTermination(5, TimeUnit.SECONDS));
        assertTrue(pool.isShutdown());
        assertTrue(pool.isTerminated());
    }

    @Test
    @DisplayName("awaitTermination on a pool that was never shut down times out and returns false")
    void awaitWithoutShutdown() throws InterruptedException {
        SimpleThreadPool pool = pool(1);

        assertFalse(pool.awaitTermination(20, TimeUnit.MILLISECONDS));
        assertFalse(pool.isTerminated());
    }

    @Test
    @DisplayName("shutdownNow hands back submitted tasks too, and their futures stay unfinished until cancelled")
    void shutdownNowReturnsSubmittedTasks() throws InterruptedException {
        SimpleThreadPool pool = pool(1);
        CountDownLatch release = new CountDownLatch(1);
        Future<String> report;
        List<Runnable> neverRan;
        try {
            occupyAWorker(pool, release);
            report = pool.submit(() -> "report");

            neverRan = pool.shutdownNow();
        } finally {
            release.countDown();
        }

        assertEquals(1, neverRan.size(), "the submitted task was still waiting in the queue");
        assertFalse(report.isDone(), "nothing ran the task, so its future cannot be done");
        assertTrue(report.cancel(false), "the caller can still cancel a task that never ran");
        assertTrue(report.isDone());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a task handed to execute while another thread calls shutdownNow either runs, is returned or is rejected")
    void executeRacingShutdownNow() throws InterruptedException {
        GatedQueue queue = new GatedQueue(8);
        SimpleThreadPool pool = new SimpleThreadPool(2, queue, new AbortPolicy(), threads);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        AtomicBoolean ran = new AtomicBoolean();
        AtomicBoolean rejected = new AtomicBoolean();
        AtomicReference<List<Runnable>> returned = new AtomicReference<>(List.of());
        Runnable task = () -> ran.set(true);
        queue.arm();
        Thread caller = threads.startHelper(() -> {
            try {
                pool.execute(task);
            } catch (RejectedTaskException e) {
                rejected.set(true);
            }
        }, problems);
        Thread stopper = null;
        try {
            queue.awaitHeld();
            Thread stopping = threads.startHelper(() -> returned.set(pool.shutdownNow()), problems);
            stopper = stopping;
            waitUntil(() -> parked(stopping)
                            || (!stopping.isAlive() && (threads.workersStopped() || !problems.isEmpty())),
                    "shutdownNow neither waited for execute's lock nor stopped the workers");
        } finally {
            queue.open();
        }

        threads.joinHelpers(caller, stopper);
        assertEquals(List.of(), List.copyOf(problems));
        assertTrue(pool.awaitTermination(5, TimeUnit.SECONDS), "the workers should stop after shutdownNow");
        assertTrue(ran.get() || rejected.get() || returned.get().contains(task),
                "execute accepted the task after shutdownNow had emptied the queue, so it was lost:"
                        + " check the state and queue the task under one lock that shutdownNow takes too");
    }

    private SimpleThreadPool pool(int workerCount) {
        return new SimpleThreadPool(workerCount, new ArrayBlockingQueue<>(8), new AbortPolicy(), threads);
    }

    private static void occupyAWorker(SimpleThreadPool pool, CountDownLatch release) throws InterruptedException {
        CountDownLatch running = new CountDownLatch(1);
        pool.execute(() -> {
            running.countDown();
            try {
                release.await(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        assertTrue(running.await(5, TimeUnit.SECONDS), "a free worker should start the task");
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

    /** A work queue whose next insert, once armed, waits at a gate until the test opens it. */
    private static final class GatedQueue extends ArrayBlockingQueue<Runnable> {
        private final AtomicBoolean armed = new AtomicBoolean();
        private final CountDownLatch held = new CountDownLatch(1);
        private final CountDownLatch gate = new CountDownLatch(1);

        GatedQueue(int capacity) {
            super(capacity);
        }

        void arm() {
            armed.set(true);
        }

        void awaitHeld() throws InterruptedException {
            if (!held.await(5, TimeUnit.SECONDS)) {
                fail("execute never handed its task to the queue with offer");
            }
        }

        void open() {
            gate.countDown();
        }

        @Override
        public boolean offer(Runnable task) {
            pass();
            return super.offer(task);
        }

        @Override
        public boolean offer(Runnable task, long timeout, TimeUnit unit) throws InterruptedException {
            pass();
            return super.offer(task, timeout, unit);
        }

        @Override
        public void put(Runnable task) throws InterruptedException {
            pass();
            super.put(task);
        }

        private void pass() {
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
            Thread worker = new Thread(work, "hidden-shutdown-worker-" + (workers.size() + 1));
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

        boolean workersStopped() {
            return workers.stream().noneMatch(Thread::isAlive);
        }

        void joinHelpers(Thread... helpers) throws InterruptedException {
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            for (Thread helper : helpers) {
                if (helper != null) {
                    helper.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
                    assertFalse(helper.isAlive(), "a call to execute or shutdownNow never returned");
                }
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
                fail("Threads from an earlier test are still running: is a call stuck inside the pool,"
                        + " or a worker that ignores interrupts?");
            }
        }
    }
}
