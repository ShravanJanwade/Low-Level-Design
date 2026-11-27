package dailygrind.prices;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** The till: rings up a drink, and saves prices it has already fetched, in its own copy of the code. */
public final class Till {
    private final PriceService prices;
    private final Map<String, Long> seen = new HashMap<>();

    public Till(PriceService prices) {
        this.prices = Objects.requireNonNull(prices, "prices");
    }

    public long ring(String item) {
        Long cents = seen.get(item);
        if (cents == null) {
            cents = prices.priceCents(item);
            seen.put(item, cents);
        }
        return cents;
    }

    public void forgetPrices() {
        seen.clear();
    }
}
