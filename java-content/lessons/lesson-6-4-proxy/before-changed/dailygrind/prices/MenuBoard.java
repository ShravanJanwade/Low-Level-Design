package dailygrind.prices;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** The menu board: shows a drink with its price, and saves prices it has already fetched. */
public final class MenuBoard {
    private final PriceService prices;
    private final Map<String, Long> seen = new HashMap<>();

    public MenuBoard(PriceService prices) {
        this.prices = Objects.requireNonNull(prices, "prices");
    }

    public String line(String item) {
        Long cents = seen.get(item);
        if (cents == null) {
            cents = prices.priceCents(item);
            seen.put(item, cents);
        }
        return item + " " + cents;
    }

    public void forgetPrices() {
        seen.clear();
    }
}
