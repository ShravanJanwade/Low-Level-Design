package threadpool.policy;

/** What the pool does with a task when its work queue is full. */
public interface RejectionPolicy {
    /** Deals with a task the pool could not queue: run it, drop it or throw. */
    void reject(Runnable task);
}
