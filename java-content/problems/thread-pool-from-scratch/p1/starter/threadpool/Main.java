package threadpool;

import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.atomic.AtomicInteger;
import threadpool.exception.RejectedTaskException;
import threadpool.policy.AbortPolicy;
import threadpool.policy.CallerRunsPolicy;
import threadpool.policy.RejectionPolicy;
import threadpool.pool.SimpleThreadPool;

/** Runs part 1: three workers share eight tasks, then a full queue meets each rejection policy. */
public final class Main {
    private static final int TASKS = 8;

    public static void main(String[] args) throws InterruptedException {
        SimpleThreadPool pool =
                new SimpleThreadPool(3, new ArrayBlockingQueue<>(10), new AbortPolicy(), daemonWorkers());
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

        fullQueue("AbortPolicy", new AbortPolicy());
        fullQueue("CallerRunsPolicy", new CallerRunsPolicy());
    }

    /** One busy worker and a queue of two that is full: the fourth task meets the policy. */
    private static void fullQueue(String name, RejectionPolicy policy) throws InterruptedException {
        SimpleThreadPool pool = new SimpleThreadPool(1, new ArrayBlockingQueue<>(2), policy, daemonWorkers());
        CountDownLatch running = new CountDownLatch(1);
        CountDownLatch release = new CountDownLatch(1);
        pool.execute(() -> {
            running.countDown();
            awaitQuietly(release);
        });
        running.await();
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

    /** Part 1 has no shutdown yet, so the demo's workers are daemon threads and end with the program. */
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
