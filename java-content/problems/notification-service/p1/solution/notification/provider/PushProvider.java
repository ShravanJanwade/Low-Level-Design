package notification.provider;

import java.util.ArrayList;
import java.util.List;

/** A stand-in for a third-party push notification service. It records what it was asked to send. Leave this file as it is. */
public final class PushProvider {
    private final List<String> sent = new ArrayList<>();

    public void push(String deviceToken, String title, String body) {
        sent.add(deviceToken + " | " + title + " | " + body);
    }

    /** Every push sent so far, as "device | title | body", oldest first. */
    public List<String> sent() {
        return List.copyOf(sent);
    }
}
