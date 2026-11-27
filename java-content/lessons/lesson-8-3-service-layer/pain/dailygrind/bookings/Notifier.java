package dailygrind.bookings;

/** Sends a customer a text message. */
public interface Notifier {
    void send(String customer, String message);
}
