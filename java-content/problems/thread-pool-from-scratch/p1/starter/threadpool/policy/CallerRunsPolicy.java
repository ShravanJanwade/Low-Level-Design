package threadpool.policy;

/** Runs a task the full pool cannot queue on the caller's own thread, which slows the caller down. */
public final class CallerRunsPolicy implements RejectionPolicy {
    @Override
    public void reject(Runnable task) {
        throw new UnsupportedOperationException("Part 1: run the task on the thread that called execute");
    }
}
