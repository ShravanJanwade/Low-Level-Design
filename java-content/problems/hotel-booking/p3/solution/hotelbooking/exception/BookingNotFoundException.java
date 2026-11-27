package hotelbooking.exception;

/** Thrown for a booking id the hotel never issued. */
public final class BookingNotFoundException extends RuntimeException {
    public BookingNotFoundException(String bookingId) {
        super("No booking with id " + bookingId);
    }
}
