package eventbus.bus;

import java.util.ArrayDeque;
import java.util.Objects;
import java.util.Queue;
import java.util.concurrent.Executor;

/** One subscriber's lane: runs its deliveries one at a time, in the order they were queued, on a shared executor. */
final class Lane {
    private final Executor executor;
    private final Queue<Runnable> waiting = new ArrayDeque<>(); // guarded by this
    private boolean scheduled; // guarded by this: a drain of this lane is queued on, or running in, the executor

    Lane(Executor executor) {
        this.executor = Objects.requireNonNull(executor, "executor");
    }

    /** Adds a delivery to the end of the lane, and starts a drain if the lane was idle. */
    void submit(Runnable delivery) {
        boolean start;
        synchronized (this) {
            waiting.add(delivery);
            start = !scheduled;
            scheduled = true;
        }
        if (start) {
            executor.execute(this::drain); // outside the lock: a direct executor runs the drain right here
        }
    }

    /** Runs the queued deliveries one after another until none are left, then marks the lane idle. */
    private void drain() {
        while (true) {
            Runnable next;
            synchronized (this) {
                next = waiting.poll();
                if (next == null) {
                    scheduled = false;
                    return;
                }
            }
            next.run(); // outside the lock, so a handler can publish to its own lane
        }
    }
}
