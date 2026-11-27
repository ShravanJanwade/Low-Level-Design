package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** The screen above the pickup counter that calls out each finished drink. */
public final class PickupScreen {
    private final List<String> calls = new ArrayList<>();

    public void call(String customer) {
        calls.add(customer);
    }

    public List<String> calls() {
        return List.copyOf(calls);
    }
}
