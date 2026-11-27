package dailygrind.bookings;

/** The base of every failure in the booking flow, so a caller can catch them all in one place. */
public abstract class BookingException extends RuntimeException {
    protected BookingException(String message) {
        super(message);
    }
}
