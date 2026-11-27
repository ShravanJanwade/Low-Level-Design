package dailygrind.bookings;

/** Tells a customer about their booking. The implementation picks the words and the channel. */
public interface Notifier {
    void bookingConfirmed(Booking booking);
}
