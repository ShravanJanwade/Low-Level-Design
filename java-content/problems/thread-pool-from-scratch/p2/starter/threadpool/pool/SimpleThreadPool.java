package threadpool.pool;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.Callable;
import java.util.concurrent.Future;
import java.util.concurrent.ThreadFactory;
import threadpool.policy.RejectionPolicy;

/** A fixed set of worker threads that take tasks from one shared queue and run them. */
public final class SimpleThreadPool {
    private final BlockingQueue<Runnable> workQueue;
    private final RejectionPolicy rejectionPolicy;
    private final List<Thread> workers;

    public SimpleThreadPool(
            int workerCount,
            BlockingQueue<Runnable> workQueue,
            RejectionPolicy rejectionPolicy,
            ThreadFactory threadFactory) {
        if (workerCount < 1) {
            throw new IllegalArgumentException("A pool needs at least one worker, not " + workerCount);
        }
        this.workQueue = Objects.requireNonNull(workQueue, "workQueue");
        this.rejectionPolicy = Objects.requireNonNull(rejectionPolicy, "rejectionPolicy");
        Objects.requireNonNull(threadFactory, "threadFactory");
        List<Thread> threads = new ArrayList<>();
        for (int i = 0; i < workerCount; i++) {
            threads.add(Objects.requireNonNull(threadFactory.newThread(this::runWorker), "new thread"));
        }
        this.workers = List.copyOf(threads);
        workers.forEach(Thread::start); // last, so every field is set before a worker reads it
    }

    /** Queues the task for the next free worker, or hands it to the rejection policy when the queue is full. */
    public void execute(Runnable task) {
        Objects.requireNonNull(task, "task");
        if (!workQueue.offer(task)) {
            rejectionPolicy.reject(task);
        }
    }

    /** Part 2: queues the task like execute and returns a future that will hold its result. */
    public <T> Future<T> submit(Callable<T> task) {
        throw new UnsupportedOperationException(
                "Part 2: wrap the callable in a Future of your own and hand it to execute");
    }

    /** Each worker's loop: wait for the next task, run it, repeat. An interrupted worker stops. */
    private void runWorker() {
        while (true) {
            Runnable task;
            try {
                task = workQueue.take();
            } catch (InterruptedException stop) {
                return;
            }
            runSafely(task);
        }
    }

    /** Runs one task; an exception goes to the worker's uncaught-exception handler, and the worker lives on. */
    private static void runSafely(Runnable task) {
        try {
            task.run();
        } catch (RuntimeException failure) {
            Thread worker = Thread.currentThread();
            worker.getUncaughtExceptionHandler().uncaughtException(worker, failure);
        }
    }
}
