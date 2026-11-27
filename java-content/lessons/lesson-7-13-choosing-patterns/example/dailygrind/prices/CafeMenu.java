package dailygrind.prices;

import java.util.Map;

/** The café's own price list. Imagine every lookup reading from a slow database. */
public final class CafeMenu implements Menu {
    private final Map<String, Long> prices;
    private int lookups;

    public CafeMenu(Map<String, Long> prices) {
        this.prices = Map.copyOf(prices);
    }

    @Override
    public long priceCents(String drink) {
        lookups++;
        Long price = prices.get(drink);
        if (price == null) {
            throw new IllegalArgumentException("not on the menu: " + drink);
        }
        return price;
    }

    public int lookups() {
        return lookups;
    }
}
