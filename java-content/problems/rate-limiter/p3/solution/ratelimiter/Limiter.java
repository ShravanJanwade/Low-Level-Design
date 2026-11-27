package ratelimiter;

/** One client's limit: it decides, request by request, whether the next one may go ahead. */
public interface Limiter {
    /** Uses up one request's share of the limit if there is room: true means allow it. */
    boolean tryAcquire();
}
