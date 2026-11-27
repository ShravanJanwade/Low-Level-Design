package dailygrind.board;

import java.util.Objects;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentMap;

/** The screen above the espresso machine: how many of each drink have been ordered. */
public final class BaristaBoard {
    private final ConcurrentMap<String, Integer> orders;

    public BaristaBoard(ConcurrentMap<String, Integer> orders) {
        this.orders = Objects.requireNonNull(orders, "orders");
    }

    /** Every drink and its count, sorted by name. */
    public String render() {
        return new TreeMap<>(orders).toString();
    }
}
