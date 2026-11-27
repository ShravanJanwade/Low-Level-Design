package dailygrind.bookings;

/** A validation error: the request itself is wrong, so the customer can fix it and try again. */
public final class InvalidBookingException extends BookingException {
    public InvalidBookingException(String message) {
        super(message);
    }
}
