package connectionpool.pool;

/** Thrown when no connection comes free before an acquire's timeout runs out. */
public final class PoolTimeoutException extends RuntimeException {
    public PoolTimeoutException(String message) {
        super(message);
    }
}
