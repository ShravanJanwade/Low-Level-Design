package dailygrind.notify;

import java.util.ArrayList;
import java.util.List;

/** Sends order updates by email. In this exercise it records each message instead of sending it. */
public final class EmailNotifier implements Notifier {
    private final List<String> sent = new ArrayList<>();

    @Override
    public void send(Customer customer, String message) {
        sent.add("EMAIL to " + customer.email() + ": " + message);
    }

    public List<String> sent() {
        return List.copyOf(sent);
    }
}
