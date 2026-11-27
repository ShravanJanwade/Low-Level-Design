package dailygrind.menu;

import java.util.Objects;

/** Rings up drinks at the counter. */
public final class Till {
    private final MenuPrices prices;

    public Till(MenuPrices prices) {
        this.prices = Objects.requireNonNull(prices, "prices");
    }

    /** The price of one drink, in cents. */
    public long priceOf(String item) {
        return prices.priceOf(item);
    }
}
