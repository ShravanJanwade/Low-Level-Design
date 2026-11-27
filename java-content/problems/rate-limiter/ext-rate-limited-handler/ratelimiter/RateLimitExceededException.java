package ratelimiter;

/** Thrown when a client is over its limit; a web layer would answer "429 Too Many Requests". */
public final class RateLimitExceededException extends RuntimeException {
    public RateLimitExceededException(String clientId) {
        super(clientId + " is over its rate limit");
    }
}
