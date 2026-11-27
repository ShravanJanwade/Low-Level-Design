package dailygrind.menu;

import java.util.Map;
import java.util.Objects;

/** Rings up drinks, reading prices from the map every class shares. */
public final class Till {
    private final Map<String, Long> prices; // guarded by synchronized (prices)

    public Till(Map<String, Long> prices) {
        this.prices = Objects.requireNonNull(prices, "prices");
    }

    /** The price of one drink, in cents. */
    public long priceOf(String item) {
        synchronized (prices) {
            Long cents = prices.get(item);
            if (cents == null) {
                throw new IllegalArgumentException("Not on the menu: " + item);
            }
            return cents;
        }
    }
}
