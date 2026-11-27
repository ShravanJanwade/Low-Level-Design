package threadpool;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Future;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import threadpool.exception.RejectedTaskException;
import threadpool.policy.AbortPolicy;
import threadpool.policy.CallerRunsPolicy;
import threadpool.policy.RejectionPolicy;
import threadpool.pool.SimpleThreadPool;

/** Runs parts 1 and 2: shared work, futures with results, failures and cancelling, and full queues. */
public final class Main {
    private static final int TASKS = 8;

    public static void main(String[] args) throws InterruptedException, ExecutionException {
        SimpleThreadPool pool =
                new SimpleThreadPool(3, new ArrayBlockingQueue<>(10), new AbortPolicy(), daemonWorkers());
        sharedWork(pool);
        futures(pool);
        cancelWhileQueued();
        fullQueue("AbortPolicy", new AbortPolicy());
        fullQueue("CallerRunsPolicy", new CallerRunsPolicy());
    }

    private static void sharedWork(SimpleThreadPool pool) throws InterruptedException {
        AtomicInteger total = new AtomicInteger();
        CountDownLatch done = new CountDownLatch(TASKS);
        for (int n = 1; n <= TASKS; n++) {
            int number = n;
            pool.execute(() -> {
                total.addAndGet(number);
                done.countDown();
            });
        }
        done.await();
        System.out.println(TASKS + " tasks on 3 workers added up to " + total.get());
    }

    /** Futures come back in the order they were submitted, whichever worker finishes first. */
    private static void futures(SimpleThreadPool pool) throws InterruptedException, ExecutionException {
        List<Future<Integer>> squares = new ArrayList<>();
        for (int n = 1; n <= 4; n++) {
            int number = n;
            squares.add(pool.submit(() -> number * number));
        }
        List<Integer> results = new ArrayList<>();
        for (Future<Integer> square : squares) {
            results.add(square.get());
        }
        System.out.println("Squares from 4 futures: " + results);

        Future<Integer> failing = pool.submit(() -> {
            throw new IllegalStateException("the price list is missing");
        });
        try {
            failing.get();
        } catch (ExecutionException e) {
            System.out.println("A failing task: get() threw ExecutionException caused by " + e.getCause());
        }
    }

    /** One worker is busy, so a submitted task waits in the queue, where cancel stops it for good. */
    private static void cancelWhileQueued() throws InterruptedException, ExecutionException {
        SimpleThreadPool pool = new SimpleThreadPool(1, new ArrayBlockingQueue<>(2), new AbortPolicy(), daemonWorkers());
        CountDownLatch release = occupyTheWorker(pool);
        AtomicBoolean ran = new AtomicBoolean();
        Future<String> report = pool.submit(() -> {
            ran.set(true);
            return "report";
        });
        boolean cancelled = report.cancel(false);
        release.countDown();
        pool.submit(() -> "a later task").get(); // the worker passes the cancelled task first
        System.out.println("Cancelled while queued: " + cancelled + ", isDone " + report.isDone()
                + ", ran " + ran.get());
    }

    /** One busy worker and a queue of two that is full: the fourth task meets the policy. */
    private static void fullQueue(String name, RejectionPolicy policy) throws InterruptedException {
        SimpleThreadPool pool = new SimpleThreadPool(1, new ArrayBlockingQueue<>(2), policy, daemonWorkers());
        CountDownLatch release = occupyTheWorker(pool);
        pool.execute(() -> {});
        pool.execute(() -> {});
        Thread caller = Thread.currentThread();
        try {
            pool.execute(() -> System.out.println(
                    name + ": the fourth task ran on the caller's thread: " + (Thread.currentThread() == caller)));
        } catch (RejectedTaskException rejected) {
            System.out.println(name + ": " + rejected.getMessage());
        } finally {
            release.countDown();
        }
    }

    /** Gives the pool's only worker a task that holds it until the returned latch opens. */
    private static CountDownLatch occupyTheWorker(SimpleThreadPool pool) throws InterruptedException {
        CountDownLatch running = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        pool.execute(() -> {
            running.countDown();
            awaitQuietly(release);
        });
        running.await();
        return release;
    }

    /** Parts 1 and 2 have no shutdown yet, so the demo's workers are daemon threads and end with the program. */
    private static ThreadFactory daemonWorkers() {
        AtomicInteger count = new AtomicInteger();
        return work -> {
            Thread worker = new Thread(work, "worker-" + count.incrementAndGet());
            worker.setDaemon(true);
            return worker;
        };
    }

    private static void awaitQuietly(CountDownLatch latch) {
        try {
            latch.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
