package dailygrind.alerts;

/** Sends one message to one customer on one channel, and returns the message as delivered. */
public interface Notifier {
    String send(String customer, String text);
}
