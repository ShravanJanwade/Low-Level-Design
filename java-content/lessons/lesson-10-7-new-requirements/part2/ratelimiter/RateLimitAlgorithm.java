package ratelimiter;

/** One client's limit: answers whether that client's next request may go through. */
public interface RateLimitAlgorithm {
    boolean tryAcquire();
}
