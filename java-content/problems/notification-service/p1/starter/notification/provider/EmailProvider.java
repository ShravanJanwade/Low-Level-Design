package notification.provider;

import java.util.ArrayList;
import java.util.List;

/** A stand-in for a third-party email service's client. It records what it was asked to send. Leave this file as it is. */
public final class EmailProvider {
    private final List<String> sent = new ArrayList<>();

    public void sendEmail(String to, String subject, String body) {
        sent.add(to + " | " + subject + " | " + body);
    }

    /** Every email sent so far, as "to | subject | body", oldest first. */
    public List<String> sent() {
        return List.copyOf(sent);
    }
}
