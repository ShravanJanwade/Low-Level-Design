package dailygrind.menu;

import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;

/** The menu board above the counter. */
public final class PriceBoard {
    private final Map<String, Long> prices; // guarded by synchronized (prices)

    public PriceBoard(Map<String, Long> prices) {
        this.prices = Objects.requireNonNull(prices, "prices");
    }

    /** Every price, sorted by drink. */
    public String render() {
        synchronized (prices) {
            return new TreeMap<>(prices).toString();
        }
    }
}
