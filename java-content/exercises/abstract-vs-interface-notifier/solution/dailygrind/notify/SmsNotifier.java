package dailygrind.notify;

import java.util.ArrayList;
import java.util.List;

/** Sends order updates by text message. In this exercise it records each message instead of sending it. */
public final class SmsNotifier implements Notifier {
    private static final int MAX_LENGTH = 160;
    private static final String CUT_MARK = "...";

    private final List<String> sent = new ArrayList<>();

    @Override
    public void send(Customer customer, String message) {
        if (!customer.hasPhone()) {
            throw new IllegalArgumentException("no phone number for " + customer.name());
        }
        sent.add("SMS to " + customer.phone() + ": " + fit(message));
    }

    public List<String> sent() {
        return List.copyOf(sent);
    }

    private static String fit(String message) {
        if (message.length() <= MAX_LENGTH) {
            return message;
        }
        return message.substring(0, MAX_LENGTH - CUT_MARK.length()) + CUT_MARK;
    }
}
