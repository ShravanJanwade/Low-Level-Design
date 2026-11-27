package threadpool.policy;

import threadpool.exception.RejectedTaskException;

/** Refuses a task the full pool cannot queue, so the caller learns about it at once. */
public final class AbortPolicy implements RejectionPolicy {
    @Override
    public void reject(Runnable task) {
        throw new RejectedTaskException("The work queue is full, so the task was rejected");
    }
}
