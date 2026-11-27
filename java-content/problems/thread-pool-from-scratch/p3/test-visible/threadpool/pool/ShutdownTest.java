package threadpool.pool;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.Collections;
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

/**
 * The race holds one execute inside workQueue.offer, after it has decided to accept its task,
 * while another thread shuts the pool down. A task accepted then must still run or be rejected.
 */
@Timeout(10)
@DisplayName("SimpleThreadPool shutdown, part 3")
class ShutdownTest {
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
    @DisplayName("shutdown lets the running task and every queued task finish, then the workers stop")
    void shutdownDrainsTheQueue() throws InterruptedException {
        SimpleThreadPool pool = pool(1);
        CountDownLatch release = new CountDownLatch(1);
        List<Integer> ran = Collections.synchronizedList(new ArrayList<>());
        try {
            occupyAWorker(pool, release);
            for (int i = 1; i <= 3; i++) {
                int task = i;
                pool.execute(() -> ran.add(task));
            }

            pool.shutdown();

            assertTrue(pool.isShutdown());
            assertFalse(pool.isTerminated(), "a worker is still running a task");
        } finally {
            release.countDown();
        }
        assertTrue(pool.awaitTermination(5, TimeUnit.SECONDS), "the worker should stop once the queue is empty");
        assertEquals(List.of(1, 2, 3), List.copyOf(ran), "every task queued before shutdown should still run");
        assertTrue(pool.isTerminated());
    }

    @Test
    @DisplayName("after shutdown, execute and submit throw RejectedTaskException, even with CallerRunsPolicy")
    void shutdownRefusesNewTasks() {
        SimpleThreadPool pool = new SimpleThreadPool(2, new ArrayBlockingQueue<>(8), new CallerRunsPolicy(), threads);
        AtomicBoolean ran = new AtomicBoolean();

        pool.shutdown();

        assertThrows(RejectedTaskException.class, () -> pool.execute(() -> ran.set(true)));
        assertThrows(RejectedTaskException.class, () -> pool.submit(() -> "late"));
        assertFalse(ran.get(), "a shut-down pool must not run a new task, not even on the caller's thread");
    }

    @Test
    @DisplayName("shutdown never interrupts a running task")
    void shutdownDoesNotInterrupt() throws InterruptedException {
        SimpleThreadPool pool = pool(1);
        CountDownLatch running = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        AtomicBoolean interrupted = new AtomicBoolean();
        try {
            pool.execute(() -> {
                running.countDown();
                interrupted.set(interruptedWhileWaiting(release));
            });
            assertTrue(running.await(5, TimeUnit.SECONDS), "a free worker should start the task");

            pool.shutdown();
        } finally {
            release.countDown();
        }

        assertTrue(pool.awaitTermination(5, TimeUnit.SECONDS), "the worker should stop after its task");
        assertFalse(interrupted.get(), "shutdown interrupted a running task: only shutdownNow may do that");
    }

    @Test
    @DisplayName("shutdownNow returns the queued tasks in order, interrupts the running task, and the queued tasks never run")
    void shutdownNowStopsAtOnce() throws InterruptedException {
        SimpleThreadPool pool = pool(1);
        CountDownLatch running = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        AtomicBoolean interrupted = new AtomicBoolean();
        AtomicBoolean queuedRan = new AtomicBoolean();
        Runnable first = () -> queuedRan.set(true);
        Runnable second = () -> queuedRan.set(true);
        Runnable third = () -> queuedRan.set(true);
        List<Runnable> neverRan;
        try {
            pool.execute(() -> {
                running.countDown();
                interrupted.set(interruptedWhileWaiting(release));
            });
            assertTrue(running.await(5, TimeUnit.SECONDS), "a free worker should start the task");
            pool.execute(first);
            pool.execute(second);
            pool.execute(third);

            neverRan = pool.shutdownNow();
        } finally {
            release.countDown();
        }

        assertEquals(List.of(first, second, third), neverRan, "return the queued tasks, oldest first");
        assertTrue(pool.awaitTermination(5, TimeUnit.SECONDS), "the worker should stop after shutdownNow");
        assertTrue(interrupted.get(), "shutdownNow should interrupt the running task");
        assertFalse(queuedRan.get(), "a task that shutdownNow returned must never run");
    }

    @Test
    @DisplayName("awaitTermination returns false while a task still runs, and true once the workers stop")
    void awaitTermination() throws InterruptedException {
        SimpleThreadPool pool = pool(1);
        CountDownLatch release = new CountDownLatch(1);
        try {
            occupyAWorker(pool, release);
            pool.shutdown();

            assertFalse(pool.awaitTermination(20, TimeUnit.MILLISECONDS), "a worker is still running a task");
        } finally {
            release.countDown();
        }
        assertTrue(pool.awaitTermination(5, TimeUnit.SECONDS));
    }

    @Test
    @DisplayName("an idle pool's workers stop by themselves soon after shutdown")
    void idleWorkersStop() throws InterruptedException {
        SimpleThreadPool pool = pool(3);
        assertFalse(pool.isShutdown());
        assertFalse(pool.isTerminated());

        pool.shutdown();

        assertTrue(pool.awaitTermination(5, TimeUnit.SECONDS),
                "idle workers must notice the shutdown: a worker waiting in take() never does");
        assertTrue(pool.isTerminated());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a task handed to execute while another thread calls shutdown either runs or is rejected, never stranded")
    void executeRacingShutdown() throws InterruptedException {
        GatedQueue queue = new GatedQueue(8);
        SimpleThreadPool pool = new SimpleThreadPool(2, queue, new AbortPolicy(), threads);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        AtomicBoolean ran = new AtomicBoolean();
        AtomicBoolean rejected = new AtomicBoolean();
        queue.arm();
        Thread caller = threads.startHelper(() -> {
            try {
                pool.execute(() -> ran.set(true));
            } catch (RejectedTaskException e) {
                rejected.set(true);
            }
        }, problems);
        Thread shutter = null;
        try {
            queue.awaitHeld();
            Thread closing = threads.startHelper(pool::shutdown, problems);
            shutter = closing;
            waitUntil(() -> parked(closing)
                            || (!closing.isAlive() && (threads.workersStopped() || !problems.isEmpty())),
                    "shutdown neither waited for execute's lock nor let the idle workers stop");
        } finally {
            queue.open();
        }

        threads.joinHelpers(caller, shutter);
        assertEquals(List.of(), List.copyOf(problems));
        assertTrue(pool.awaitTermination(5, TimeUnit.SECONDS), "the workers should stop after the shutdown");
        assertTrue(ran.get() || rejected.get(),
                "execute accepted the task after the workers had stopped, so it will never run:"
                        + " check the state and queue the task under one lock that shutdown takes too");
    }

    private SimpleThreadPool pool(int workerCount) {
        return new SimpleThreadPool(workerCount, new ArrayBlockingQueue<>(8), new AbortPolicy(), threads);
    }

    static void occupyAWorker(SimpleThreadPool pool, CountDownLatch release) throws InterruptedException {
        CountDownLatch running = new CountDownLatch(1);
        pool.execute(() -> {
            running.countDown();
            interruptedWhileWaiting(release);
        });
        assertTrue(running.await(5, TimeUnit.SECONDS), "a free worker should start the task");
    }

    /** Waits up to five seconds for the latch and says whether the thread was interrupted meanwhile. */
    static boolean interruptedWhileWaiting(CountDownLatch latch) {
        try {
            latch.await(5, TimeUnit.SECONDS);
            return Thread.currentThread().isInterrupted();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return true;
        }
    }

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

    /** A work queue whose next insert, once armed, waits at a gate until the test opens it. */
    static final class GatedQueue extends ArrayBlockingQueue<Runnable> {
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
            Thread worker = new Thread(work, "shutdown-worker-" + (workers.size() + 1));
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

        /** Waits up to two seconds in all for the helpers to finish. */
        void joinHelpers(Thread... helpers) throws InterruptedException {
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            for (Thread helper : helpers) {
                if (helper != null) {
                    helper.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
                    assertFalse(helper.isAlive(), "a call to execute or shutdown never returned");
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

        /** Fails at once, before the test starts a thread, if threads from an earlier test are still running. */
        static void failIfEarlierThreadsAreRunning() {
            EVERY_THREAD.removeIf(thread -> !thread.isAlive());
            if (!EVERY_THREAD.isEmpty()) {
                fail("Threads from an earlier test are still running: is a call stuck inside the pool,"
                        + " or a worker that ignores interrupts?");
            }
        }
    }
}
