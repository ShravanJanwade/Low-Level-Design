package dailygrind.alerts;

import java.util.Map;
import java.util.Objects;

/** Tells customers their drink is ready, on the channel each one chose. */
public final class ReadyAlerts {
    private static final String DEFAULT_CHANNEL = "sms";

    private final NotifierRegistry notifiers;
    private final Map<String, String> channelByCustomer;

    public ReadyAlerts(NotifierRegistry notifiers, Map<String, String> channelByCustomer) {
        this.notifiers = Objects.requireNonNull(notifiers, "notifiers");
        this.channelByCustomer = Map.copyOf(channelByCustomer);
    }

    /** Sends "Your drink is ready" and returns the message as delivered. */
    public String drinkReady(String customer, String drink) {
        String channel = channelByCustomer.getOrDefault(customer, DEFAULT_CHANNEL);
        Notifier notifier = NotifierFactory.create(channel);
        return notifier.send(customer, "Your " + drink + " is ready");
    }
}
