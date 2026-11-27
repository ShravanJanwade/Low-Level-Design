package dailygrind.notify;

/** The delivery side of the bridge: how a message reaches a customer. Nothing implements it yet. */
public interface Channel {
    /** Delivers one message and returns exactly what was sent. */
    String deliver(String recipient, String subject, String body);
}
