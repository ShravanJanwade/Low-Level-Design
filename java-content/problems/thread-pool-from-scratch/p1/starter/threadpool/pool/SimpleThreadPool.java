package threadpool.pool;

import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ThreadFactory;
import threadpool.policy.RejectionPolicy;

/** A fixed set of worker threads that take tasks from one shared queue and run them. */
public final class SimpleThreadPool {

    public SimpleThreadPool(
            int workerCount,
            BlockingQueue<Runnable> workQueue,
            RejectionPolicy rejectionPolicy,
            ThreadFactory threadFactory) {
        throw new UnsupportedOperationException(
                "Part 1: make " + workerCount + " workers with the thread factory and start them");
    }

    /** Queues the task for the next free worker, or hands it to the rejection policy when the queue is full. */
    public void execute(Runnable task) {
        throw new UnsupportedOperationException(
                "Part 1: offer the task to the queue, and reject it when the queue is full");
    }
}
