package threadpool.pool;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Future;
import java.util.concurrent.ThreadFactory;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;
import threadpool.exception.RejectedTaskException;
import threadpool.policy.RejectionPolicy;

/** A fixed set of worker threads that take tasks from one shared queue and run them, until shut down. */
public final class SimpleThreadPool {
    /** How long an idle worker waits for a task before it checks the pool's state again. */
    private static final long IDLE_CHECK_MILLIS = 50;

    private enum RunState { RUNNING, SHUTDOWN, STOP }

    private final ReentrantLock lock = new ReentrantLock(); // guards state changes and each hand-off
    private final BlockingQueue<Runnable> workQueue;
    private final RejectionPolicy rejectionPolicy;
    private final List<Thread> workers;
    private final CountDownLatch stopped;
    private volatile RunState state = RunState.RUNNING; // written only while holding lock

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
        this.stopped = new CountDownLatch(workerCount);
        List<Thread> threads = new ArrayList<>();
        for (int i = 0; i < workerCount; i++) {
            threads.add(Objects.requireNonNull(threadFactory.newThread(this::runWorker), "new thread"));
        }
        this.workers = List.copyOf(threads);
        workers.forEach(Thread::start); // last, so every field is set before a worker reads it
    }

    /** Queues the task for the next free worker; a full queue goes to the policy, a shut-down pool throws. */
    public void execute(Runnable task) {
        Objects.requireNonNull(task, "task");
        boolean queued;
        lock.lock();
        try {
            if (state != RunState.RUNNING) {
                throw new RejectedTaskException("The pool is shut down, so it takes no new tasks");
            }
            queued = workQueue.offer(task);
        } finally {
            lock.unlock();
        }
        if (!queued) {
            rejectionPolicy.reject(task); // outside the lock: CallerRunsPolicy runs the task right here
        }
    }

    /** Queues the task like execute and returns a future that will hold its result. */
    public <T> Future<T> submit(Callable<T> task) {
        TaskFuture<T> future = new TaskFuture<>(task);
        execute(future);
        return future;
    }

    /** Takes no new tasks; the workers finish every queued task, then stop. Running tasks are not interrupted. */
    public void shutdown() {
        lock.lock();
        try {
            if (state == RunState.RUNNING) {
                state = RunState.SHUTDOWN;
            }
        } finally {
            lock.unlock();
        }
    }

    /** Takes no new tasks, empties the queue, interrupts every worker, and returns the tasks that never ran. */
    public List<Runnable> shutdownNow() {
        List<Runnable> neverRan = new ArrayList<>();
        lock.lock();
        try {
            state = RunState.STOP;
            workQueue.drainTo(neverRan);
        } finally {
            lock.unlock();
        }
        workers.forEach(Thread::interrupt);
        return neverRan;
    }

    /** Waits until every worker has stopped, or the timeout passes; true if they all stopped. */
    public boolean awaitTermination(long timeout, TimeUnit unit) throws InterruptedException {
        return stopped.await(timeout, unit);
    }

    public boolean isShutdown() {
        return state != RunState.RUNNING;
    }

    public boolean isTerminated() {
        return isShutdown() && stopped.getCount() == 0;
    }

    /** Each worker's loop: take the next task and run it, until nextTask says to stop. */
    private void runWorker() {
        try {
            for (Runnable task = nextTask(); task != null; task = nextTask()) {
                runSafely(task);
            }
        } finally {
            stopped.countDown();
        }
    }

    /** The next task, or null when this worker should stop: after shutdownNow, or a shutdown with nothing left. */
    private Runnable nextTask() {
        try {
            while (state == RunState.RUNNING || (state == RunState.SHUTDOWN && !workQueue.isEmpty())) {
                Runnable task = workQueue.poll(IDLE_CHECK_MILLIS, TimeUnit.MILLISECONDS);
                if (task != null) {
                    return task;
                }
            }
            return null;
        } catch (InterruptedException stop) {
            return null; // shutdownNow, or an interrupt from outside the pool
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
