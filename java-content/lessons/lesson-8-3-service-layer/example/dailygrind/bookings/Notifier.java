package dailygrind.bookings;

/** Tells a customer what happened to their booking. The implementation picks the words and the channel. */
public interface Notifier {
    void bookingCancelled(Booking booking, long refundCents);
}
