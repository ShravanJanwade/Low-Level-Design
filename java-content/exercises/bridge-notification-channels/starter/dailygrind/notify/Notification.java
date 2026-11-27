package dailygrind.notify;

/** A message Daily Grind sends a customer. Today each type-and-channel pair is its own class. */
public interface Notification {
    /** Sends this notification and returns exactly what was delivered. */
    String send(String recipient);
}
