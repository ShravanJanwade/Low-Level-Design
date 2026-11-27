package dailygrind.waitlist.exception;

/** Thrown when a table comes free but no waiting party fits around it. */
public final class NobodyFitsException extends RuntimeException {
    public NobodyFitsException(int freeSeats) {
        super("Nobody waiting fits a table for " + freeSeats);
    }
}
