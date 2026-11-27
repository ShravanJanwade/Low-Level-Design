package dailygrind.floor;

import java.util.ArrayList;
import java.util.List;

/** The customer's phone app: it follows each order and pauses coffee when the café cannot make it. */
public final class CustomerApp {
    private final List<String> messages = new ArrayList<>();

    public void ordered(int number) {
        messages.add("#" + number + " received");
    }

    public void ready(int number) {
        messages.add("#" + number + " is ready");
    }

    public void pauseCoffee() {
        messages.add("coffee is paused");
    }

    public String display() {
        return "app: " + String.join(", ", messages);
    }
}
