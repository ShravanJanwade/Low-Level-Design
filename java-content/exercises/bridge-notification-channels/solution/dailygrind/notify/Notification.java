package dailygrind.notify;

import java.util.Objects;

/** The abstraction side of the bridge: what to tell a customer, sent through the channel it holds. */
public abstract class Notification {
    private final Channel channel;

    protected Notification(Channel channel) {
        this.channel = Objects.requireNonNull(channel, "channel");
    }

    /** Sends this notification and returns exactly what was delivered. */
    public final String send(String recipient) {
        return channel.deliver(Objects.requireNonNull(recipient, "recipient"), subject(), body());
    }

    /** A short line: an email subject or a push banner. */
    protected abstract String subject();

    /** The full message. */
    protected abstract String body();
}
