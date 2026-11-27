package notification.provider;

import java.util.ArrayList;
import java.util.List;
import notification.exception.DeliveryException;

/** A stand-in for a third-party email service's client. It records what it was asked to send. Leave this file as it is. */
public final class EmailProvider {
    private final List<String> sent = new ArrayList<>();
    private int failuresLeft;

    public void sendEmail(String to, String subject, String body) {
        if (failuresLeft > 0) {
            failuresLeft--;
            throw new DeliveryException("email provider unavailable");
        }
        sent.add(to + " | " + subject + " | " + body);
    }

    /** Makes the next calls fail with DeliveryException, as if the provider were down. */
    public void failNext(int calls) {
        failuresLeft = calls;
    }

    /** Every email sent so far, as "to | subject | body", oldest first. */
    public List<String> sent() {
        return List.copyOf(sent);
    }
}
