package dailygrind.notify;

import java.util.ArrayList;
import java.util.List;

/** Sends order updates by email. In this exercise it records each message instead of sending it. */
public final class EmailNotifier {
    private final List<String> sent = new ArrayList<>();

    public void send(Customer customer, String message) {
        sent.add("EMAIL to " + customer.email() + ": " + message);
    }

    public List<String> sent() {
        return List.copyOf(sent);
    }
}
