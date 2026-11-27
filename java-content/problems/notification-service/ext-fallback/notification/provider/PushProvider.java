package notification.provider;

import java.util.ArrayList;
import java.util.List;
import notification.exception.DeliveryException;

/** A stand-in for a third-party push notification service. It records what it was asked to send. Leave this file as it is. */
public final class PushProvider {
    private final List<String> sent = new ArrayList<>();
    private int failuresLeft;

    public void push(String deviceToken, String title, String body) {
        if (failuresLeft > 0) {
            failuresLeft--;
            throw new DeliveryException("push service unavailable");
        }
        sent.add(deviceToken + " | " + title + " | " + body);
    }

    /** Makes the next calls fail with DeliveryException, as if the service were down. */
    public void failNext(int calls) {
        failuresLeft = calls;
    }

    /** Every push sent so far, as "device | title | body", oldest first. */
    public List<String> sent() {
        return List.copyOf(sent);
    }
}
