package dailygrind.board;

import java.util.Objects;
import java.util.concurrent.ConcurrentMap;

/** Rings up drinks and counts each one on the shared order map. */
public final class Till {
    private final ConcurrentMap<String, Integer> orders;

    public Till(ConcurrentMap<String, Integer> orders) {
        this.orders = Objects.requireNonNull(orders, "orders");
    }

    /** Counts one more order of the drink. */
    public void ring(String drink) {
        orders.merge(drink, 1, Integer::sum);
    }
}
