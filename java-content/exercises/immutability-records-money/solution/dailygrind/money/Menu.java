package dailygrind.money;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Daily Grind's price list. It stores and hands out Money objects without copying them. */
public final class Menu {
    private final Map<String, Money> prices = new HashMap<>();

    public void setPrice(String item, Money price) {
        prices.put(item, price);
    }

    public Optional<Money> priceOf(String item) {
        return Optional.ofNullable(prices.get(item));
    }
}
