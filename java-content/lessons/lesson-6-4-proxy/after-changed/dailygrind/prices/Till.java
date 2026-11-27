package dailygrind.prices;

import java.util.Objects;

/** The till: rings up a drink at the price its PriceService gives. */
public final class Till {
    private final PriceService prices;

    public Till(PriceService prices) {
        this.prices = Objects.requireNonNull(prices, "prices");
    }

    public long ring(String item) {
        return prices.priceCents(item);
    }
}
