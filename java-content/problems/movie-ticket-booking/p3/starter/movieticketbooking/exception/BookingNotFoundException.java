package movieticketbooking.exception;

/** Thrown when a booking id names no booking. */
public final class BookingNotFoundException extends RuntimeException {
    public BookingNotFoundException(String bookingId) {
        super("No booking with id " + bookingId);
    }
}
