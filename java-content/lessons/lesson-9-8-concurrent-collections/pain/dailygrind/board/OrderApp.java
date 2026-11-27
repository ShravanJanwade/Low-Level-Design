package dailygrind.board;

import java.util.Map;
import java.util.Objects;

/** Takes orders from the phone app and counts them on the shared order map. */
public final class OrderApp {
    private final Map<String, Integer> orders; // a synchronized map, shared with every seller

    public OrderApp(Map<String, Integer> orders) {
        this.orders = Objects.requireNonNull(orders, "orders");
    }

    /** Counts one more order of the drink. */
    public void order(String drink) {
        orders.put(drink, orders.getOrDefault(drink, 0) + 1);
    }
}
