package dailygrind.bookings;

/** Thrown when no booking has the given ID. */
public final class BookingNotFoundException extends RuntimeException {
    public BookingNotFoundException(String bookingId) {
        super("No booking " + bookingId);
    }
}
