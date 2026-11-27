package dailygrind.checkout;

import java.util.ArrayList;
import java.util.List;

/** Sends messages to customers' phones and keeps a copy of each one. */
public final class Notifier {
    private final List<String> sent = new ArrayList<>();

    public void send(String customer, String message) {
        sent.add(customer + ": " + message);
    }

    public List<String> sent() {
        return List.copyOf(sent);
    }
}
