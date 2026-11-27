package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/** Test support: runs one task on threads that start together; fails on errors and deadlines. */
final class StartingGate {
    private static final long DEADLINE_MILLIS = 5_000;

    private StartingGate() {}

    static void race(int threads, Runnable task) throws InterruptedException {
        CountDownLatch gate = new CountDownLatch(1);
        Queue<Throwable> failures = new ConcurrentLinkedQueue<>();
        List<Thread> runners = new ArrayList<>();
        for (int i = 0; i < threads; i++) {
            Thread runner =
                    new Thread(
                            () -> {
                                try {
                                    gate.await();
                                    task.run();
                                } catch (Throwable failure) {
                                    failures.add(failure);
                                }
                            });
            runner.setDaemon(true);
            runner.start();
            runners.add(runner);
        }
        gate.countDown();
        awaitAll(runners);
        if (!failures.isEmpty()) {
            throw new AssertionError("a thread failed: " + failures.peek(), failures.peek());
        }
    }

    private static void awaitAll(List<Thread> runners) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(DEADLINE_MILLIS);
        for (Thread runner : runners) {
            long left = TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime());
            runner.join(Math.max(1, left));
            if (runner.isAlive()) {
                throw new AssertionError("a thread was still running after the deadline");
            }
        }
    }
}
