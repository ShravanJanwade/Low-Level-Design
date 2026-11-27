package threadpool;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Future;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import threadpool.exception.RejectedTaskException;
import threadpool.policy.AbortPolicy;
import threadpool.policy.CallerRunsPolicy;
import threadpool.policy.RejectionPolicy;
import threadpool.pool.ListenableFuture;
import threadpool.pool.SimpleThreadPool;

/** Runs every part, then listeners that hear when a task ends, with no thread blocked in get(). */
public final class Main {
    private static final int TASKS = 8;

    public static void main(String[] args) throws InterruptedException, ExecutionException {
        SimpleThreadPool pool = new SimpleThreadPool(3, new ArrayBlockingQueue<>(10), new AbortPolicy(), workers());
        sharedWork(pool);
        futures(pool);
        stop(pool);
        cancelWhileQueued();
        fullQueue("AbortPolicy", new AbortPolicy());
        fullQueue("CallerRunsPolicy", new CallerRunsPolicy());
        gracefulShutdown();
        immediateShutdown();
        listeners();
    }

    /** Listeners hear about a finished task without anyone blocking in get(). */
    private static void listeners() throws InterruptedException {
        SimpleThreadPool pool = new SimpleThreadPool(2, new ArrayBlockingQueue<>(4), new AbortPolicy(), workers());
        CountDownLatch told = new CountDownLatch(2);
        List<String> heard = Collections.synchronizedList(new ArrayList<>());
        ListenableFuture<Integer> total = pool.submit(() -> 19 + 23);
        total.whenDone(done -> {
            heard.add("total is " + resultOf(done));
            told.countDown();
        });
        ListenableFuture<Integer> broken = pool.submit(() -> {
            throw new IllegalStateException("no stock data");
        });
        broken.whenDone(done -> {
            heard.add("broken failed: " + resultOf(done));
            told.countDown();
        });
        told.await();
        stop(pool);
        Collections.sort(heard);
        System.out.println("Listeners heard: " + heard);
    }

    private static String resultOf(Future<Integer> done) {
        try {
            return String.valueOf(done.get());
        } catch (ExecutionException e) {
            return e.getCause().getMessage();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return "interrupted";
        }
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
        SimpleThreadPool pool = new SimpleThreadPool(1, new ArrayBlockingQueue<>(2), new AbortPolicy(), workers());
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
        stop(pool);
    }

    /** One busy worker and a queue of two that is full: the fourth task meets the policy. */
    private static void fullQueue(String name, RejectionPolicy policy) throws InterruptedException {
        SimpleThreadPool pool = new SimpleThreadPool(1, new ArrayBlockingQueue<>(2), policy, workers());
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
        stop(pool);
    }

    /** shutdown(): the queued tasks still run, a late task is refused, and then the worker stops. */
    private static void gracefulShutdown() throws InterruptedException {
        SimpleThreadPool pool = new SimpleThreadPool(1, new ArrayBlockingQueue<>(4), new AbortPolicy(), workers());
        CountDownLatch release = occupyTheWorker(pool);
        AtomicInteger finished = new AtomicInteger();
        for (int i = 0; i < 3; i++) {
            pool.execute(finished::incrementAndGet);
        }
        pool.shutdown();
        String late = "accepted";
        try {
            pool.execute(() -> {});
        } catch (RejectedTaskException rejected) {
            late = "rejected";
        }
        release.countDown();
        boolean terminated = pool.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("shutdown(): " + finished.get() + " queued tasks still ran, a late task was "
                + late + ", terminated: " + terminated);
    }

    /** shutdownNow(): the queued tasks come back unrun, and the running task is interrupted. */
    private static void immediateShutdown() throws InterruptedException {
        SimpleThreadPool pool = new SimpleThreadPool(1, new ArrayBlockingQueue<>(4), new AbortPolicy(), workers());
        CountDownLatch running = new CountDownLatch(1);
        AtomicBoolean interrupted = new AtomicBoolean();
        pool.execute(() -> {
            running.countDown();
            try {
                new CountDownLatch(1).await(); // a long job that only an interrupt ends
            } catch (InterruptedException e) {
                interrupted.set(true);
            }
        });
        running.await();
        for (int i = 0; i < 3; i++) {
            pool.execute(() -> {});
        }
        List<Runnable> neverRan = pool.shutdownNow();
        boolean terminated = pool.awaitTermination(5, TimeUnit.SECONDS);
        System.out.println("shutdownNow(): " + neverRan.size() + " queued tasks came back unrun, the running task"
                + " was interrupted: " + interrupted.get() + ", terminated: " + terminated);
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

    private static void stop(SimpleThreadPool pool) throws InterruptedException {
        pool.shutdown();
        pool.awaitTermination(5, TimeUnit.SECONDS);
    }

    /** Ordinary threads: every pool in the demo is shut down, so none keeps the program alive. */
    private static ThreadFactory workers() {
        AtomicInteger count = new AtomicInteger();
        return work -> new Thread(work, "worker-" + count.incrementAndGet());
    }

    private static void awaitQuietly(CountDownLatch latch) {
        try {
            latch.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
