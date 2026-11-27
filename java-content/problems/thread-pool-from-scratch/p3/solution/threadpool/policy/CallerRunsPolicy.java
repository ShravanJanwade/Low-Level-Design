package threadpool.policy;

/** Runs a task the full pool cannot queue on the caller's own thread, which slows the caller down. */
public final class CallerRunsPolicy implements RejectionPolicy {
    @Override
    public void reject(Runnable task) {
        task.run();
    }
}
