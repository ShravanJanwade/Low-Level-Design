package dailygrind.menu;

import java.util.Objects;

/** The menu board above the counter. */
public final class PriceBoard {
    private final MenuPrices prices;

    public PriceBoard(MenuPrices prices) {
        this.prices = Objects.requireNonNull(prices, "prices");
    }

    /** Every price, sorted by drink. */
    public String render() {
        return prices.board();
    }
}
