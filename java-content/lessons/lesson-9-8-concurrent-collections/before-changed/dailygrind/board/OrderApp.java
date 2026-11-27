package dailygrind.board;

import java.util.Objects;
import java.util.concurrent.ConcurrentMap;

/** Takes orders from the phone app and counts them on the shared order map. */
public final class OrderApp {
    private final ConcurrentMap<String, Integer> orders;

    public OrderApp(ConcurrentMap<String, Integer> orders) {
        this.orders = Objects.requireNonNull(orders, "orders");
    }

    /** Counts one more order of the drink. */
    public void order(String drink) {
        orders.merge(drink, 1, Integer::sum);
    }
}
