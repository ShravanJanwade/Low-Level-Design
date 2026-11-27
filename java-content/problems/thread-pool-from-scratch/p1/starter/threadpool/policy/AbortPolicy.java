package threadpool.policy;

/** Refuses a task the full pool cannot queue, so the caller learns about it at once. */
public final class AbortPolicy implements RejectionPolicy {
    @Override
    public void reject(Runnable task) {
        throw new UnsupportedOperationException("Part 1: throw RejectedTaskException");
    }
}
