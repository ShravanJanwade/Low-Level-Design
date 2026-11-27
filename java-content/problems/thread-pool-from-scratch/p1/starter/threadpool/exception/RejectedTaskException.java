package threadpool.exception;

/** Thrown when the pool refuses a task instead of running it. */
public final class RejectedTaskException extends RuntimeException {
    public RejectedTaskException(String message) {
        super(message);
    }
}
