package ratelimiter;

import java.util.Objects;

/**
 * A protection proxy: it has the same interface as the real handler, asks the rate limiter first,
 * and lets only allowed requests through to the real one.
 */
public final class RateLimitedHandler implements RequestHandler {
    private final RequestHandler target;
    private final RateLimiter limiter;

    public RateLimitedHandler(RequestHandler target, RateLimiter limiter) {
        this.target = Objects.requireNonNull(target, "target");
        this.limiter = Objects.requireNonNull(limiter, "limiter");
    }

    @Override
    public String handle(String clientId, String request) {
        if (!limiter.allow(clientId)) {
            throw new RateLimitExceededException(clientId);
        }
        return target.handle(clientId, request);
    }
}
