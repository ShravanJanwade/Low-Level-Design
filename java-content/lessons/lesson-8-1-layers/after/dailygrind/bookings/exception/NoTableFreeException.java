package dailygrind.bookings.exception;

/** Thrown when every table that would seat the party is already booked. */
public final class NoTableFreeException extends RuntimeException {
    public NoTableFreeException(int partySize) {
        super("No free table for a party of " + partySize);
    }
}
