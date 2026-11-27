package dailygrind.bookings;

/** A domain error: no booking has this ID. */
public final class BookingNotFoundException extends BookingException {
    private final String bookingId;

    public BookingNotFoundException(String bookingId) {
        super("No booking " + bookingId);
        this.bookingId = bookingId;
    }

    public String bookingId() {
        return bookingId;
    }
}
