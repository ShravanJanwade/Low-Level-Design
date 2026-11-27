package ridesharing.exception;

/** Thrown when no free driver can take a rider's request. */
public final class NoDriverAvailableException extends RuntimeException {
    public NoDriverAvailableException(String riderId) {
        super("No driver is free for rider " + riderId);
    }
}
