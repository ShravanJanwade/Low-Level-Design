package dailygrind.board;

import java.util.Map;
import java.util.Objects;

/** Rings up drinks and counts each one on the shared order map. */
public final class Till {
    private final Map<String, Integer> orders; // a synchronized map; compound actions lock it

    public Till(Map<String, Integer> orders) {
        this.orders = Objects.requireNonNull(orders, "orders");
    }

    /** Counts one more order of the drink. */
    public void ring(String drink) {
        synchronized (orders) {
            orders.put(drink, orders.getOrDefault(drink, 0) + 1);
        }
    }
}
