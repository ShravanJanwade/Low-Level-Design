package eventbus.bus;

/** Decides whether a delivery that threw is tried again. */
public interface RetryPolicy {
    /** True to try the delivery again after this many failed attempts. */
    boolean shouldRetry(int failedAttempts, RuntimeException failure);

    /** Tries each delivery up to maxAttempts times in all. */
    static RetryPolicy upTo(int maxAttempts) {
        if (maxAttempts < 1) {
            throw new IllegalArgumentException("A delivery is tried at least once, not " + maxAttempts + " times");
        }
        return (failedAttempts, failure) -> failedAttempts < maxAttempts;
    }

    /** Never retries: the first failure is final. */
    static RetryPolicy never() {
        return (failedAttempts, failure) -> false;
    }
}
