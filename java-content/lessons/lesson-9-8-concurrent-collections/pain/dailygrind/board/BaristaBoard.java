package dailygrind.board;

import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;

/** The screen above the espresso machine: how many of each drink have been ordered. */
public final class BaristaBoard {
    private final Map<String, Integer> orders;

    public BaristaBoard(Map<String, Integer> orders) {
        this.orders = Objects.requireNonNull(orders, "orders");
    }

    /** Every drink and its count, sorted by name. */
    public String render() {
        return new TreeMap<>(orders).toString();
    }
}
