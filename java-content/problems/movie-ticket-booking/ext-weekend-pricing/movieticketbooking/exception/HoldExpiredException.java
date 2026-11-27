package movieticketbooking.exception;

/** Thrown when a customer tries to confirm a hold whose time has run out. */
public final class HoldExpiredException extends RuntimeException {
    public HoldExpiredException(String bookingId) {
        super("Hold " + bookingId + " has expired, and its seats are back on sale");
    }
}
