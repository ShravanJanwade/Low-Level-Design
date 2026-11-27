package dailygrind.prices;

import java.util.Objects;

/** The menu board: shows a drink with its price, from whatever PriceService it was given. */
public final class MenuBoard {
    private final PriceService prices;

    public MenuBoard(PriceService prices) {
        this.prices = Objects.requireNonNull(prices, "prices");
    }

    public String line(String item) {
        return item + " " + prices.priceCents(item);
    }
}
