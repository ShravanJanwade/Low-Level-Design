package dailygrind.seating;

/** Thrown when a booking was made from a version of the seat map that is no longer current. */
public final class StaleVersionException extends RuntimeException {
    public StaleVersionException(long bookedFrom, long current) {
        super("Booked from version " + bookedFrom + ", but the seat map is at version " + current);
    }
}
