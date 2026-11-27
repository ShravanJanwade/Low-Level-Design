package threadpool.pool;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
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

@Timeout(10)
@DisplayName("SimpleThreadPool, part 1, hidden cases")
class SimpleThreadPoolHiddenTest {
    private static final int SUBMITTERS = 3;
    private static final int TASKS_EACH = 70;

    private final Workers workers = new Workers();

    @BeforeEach
    void noThreadsLeftOver() {
        Workers.failIfEarlierThreadsAreRunning();
    }

    @AfterEach
    void stopWorkers() throws InterruptedException {
        workers.stopAll();
    }

    @Test
    @DisplayName("rejects a pool with fewer than one worker")
    void needsAWorker() {
        assertThrows(IllegalArgumentException.class,
                () -> new SimpleThreadPool(0, new ArrayBlockingQueue<>(4), new AbortPolicy(), workers));
        assertThrows(IllegalArgumentException.class,
                () -> new SimpleThreadPool(-2, new ArrayBlockingQueue<>(4), new AbortPolicy(), workers));
    }

    @Test
    @DisplayName("rejects a missing queue, rejection policy or thread factory")
    void rejectsNulls() {
        assertThrows(NullPointerException.class,
                () -> new SimpleThreadPool(1, null, new AbortPolicy(), workers));
        assertThrows(NullPointerException.class,
                () -> new SimpleThreadPool(1, new ArrayBlockingQueue<>(4), null, workers));
        assertThrows(NullPointerException.class,
                () -> new SimpleThreadPool(1, new ArrayBlockingQueue<>(4), new AbortPolicy(), null));
    }

    @Test
    @DisplayName("execute rejects a null task")
    void rejectsNullTask() {
        SimpleThreadPool pool = new SimpleThreadPool(1, new ArrayBlockingQueue<>(4), new AbortPolicy(), workers);

        assertThrows(NullPointerException.class, () -> pool.execute(null));
    }

    @Test
    @DisplayName("one worker runs its tasks in the order they were queued")
    void oneWorkerKeepsOrder() throws InterruptedException {
        SimpleThreadPool pool = new SimpleThreadPool(1, new ArrayBlockingQueue<>(10), new AbortPolicy(), workers);
        List<Integer> order = Collections.synchronizedList(new ArrayList<>());
        CountDownLatch done = new CountDownLatch(6);

        for (int i = 1; i <= 6; i++) {
            int task = i;
            pool.execute(() -> {
                order.add(task);
                done.countDown();
            });
        }

        assertTrue(done.await(5, TimeUnit.SECONDS), "every queued task should run");
        assertEquals(List.of(1, 2, 3, 4, 5, 6), List.copyOf(order));
    }

    @Test
    @DisplayName("a task queued while every worker is busy waits in the queue until a worker is free")
    void queuedTaskWaits() throws InterruptedException {
        BlockingQueue<Runnable> queue = new ArrayBlockingQueue<>(4);
        SimpleThreadPool pool = new SimpleThreadPool(1, queue, new AbortPolicy(), workers);
        CountDownLatch release = new CountDownLatch(1);
        CountDownLatch ran = new CountDownLatch(1);
        try {
            occupyAWorker(pool, release);

            pool.execute(ran::countDown);

            assertEquals(1, queue.size(), "the task should wait in the queue while the only worker is busy");
            assertEquals(1, ran.getCount(), "the task must not run before a worker is free");
        } finally {
            release.countDown();
        }
        assertTrue(ran.await(5, TimeUnit.SECONDS), "the worker should take the task once it is free");
    }

    @Test
    @DisplayName("AbortPolicy throws RejectedTaskException without running the task")
    void abortPolicyAlone() {
        AtomicBoolean ran = new AtomicBoolean();

        assertThrows(RejectedTaskException.class, () -> new AbortPolicy().reject(() -> ran.set(true)));
        assertFalse(ran.get());
    }

    @Test
    @DisplayName("CallerRunsPolicy runs the task straight away on the calling thread")
    void callerRunsPolicyAlone() {
        AtomicReference<Thread> ranOn = new AtomicReference<>();

        new CallerRunsPolicy().reject(() -> ranOn.set(Thread.currentThread()));

        assertSame(Thread.currentThread(), ranOn.get());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("three threads queue seventy tasks each on four workers, and every task runs exactly once")
    void manySubmitters() throws InterruptedException {
        int total = SUBMITTERS * TASKS_EACH;
        SimpleThreadPool pool =
                new SimpleThreadPool(4, new ArrayBlockingQueue<>(total), new AbortPolicy(), workers);
        AtomicIntegerArray runs = new AtomicIntegerArray(total);
        CountDownLatch done = new CountDownLatch(total);
        CountDownLatch start = new CountDownLatch(1);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        List<Thread> submitters = new ArrayList<>();
        for (int s = 0; s < SUBMITTERS; s++) {
            int first = s * TASKS_EACH;
            submitters.add(workers.startHelper(() -> {
                start.await();
                for (int task = first; task < first + TASKS_EACH; task++) {
                    int id = task;
                    pool.execute(() -> {
                        runs.incrementAndGet(id);
                        done.countDown();
                    });
                }
            }, problems));
        }

        start.countDown();

        assertTrue(done.await(5, TimeUnit.SECONDS), "every task should run");
        workers.joinHelpers(submitters);
        assertEquals(List.of(), List.copyOf(problems));
        for (int task = 0; task < total; task++) {
            assertEquals(1, runs.get(task), "task " + task + " ran " + runs.get(task) + " times");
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

    /** Work for a helper thread; anything it throws is recorded as a problem. */
    private interface Work {
        void run() throws Exception;
    }

    /** Makes daemon workers and helper threads, remembers them, and stops them when a test ends. */
    private static final class Workers implements ThreadFactory {
        /** Every thread any test in this class has started, in every run so far. */
        private static final Set<Thread> EVERY_THREAD = ConcurrentHashMap.newKeySet();

        private final List<Thread> made = new CopyOnWriteArrayList<>();

        @Override
        public Thread newThread(Runnable work) {
            Thread worker = new Thread(work, "hidden-worker-" + (made.size() + 1));
            worker.setDaemon(true);
            worker.setUncaughtExceptionHandler((thread, failure) -> { });
            made.add(worker);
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
                assertFalse(helper.isAlive(), "a thread calling execute is stuck inside it");
            }
        }

        void stopAll() throws InterruptedException {
            made.forEach(Thread::interrupt);
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            for (Thread worker : made) {
                worker.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
                assertFalse(worker.isAlive(), worker.getName() + " kept running after it was interrupted");
            }
        }

        static void failIfEarlierThreadsAreRunning() {
            EVERY_THREAD.removeIf(thread -> !thread.isAlive());
            if (!EVERY_THREAD.isEmpty()) {
                fail("Threads from an earlier test are still running: an interrupted worker must stop");
            }
        }
    }
}
