package dailygrind.desk;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** The menu: which drinks Daily Grind sells, and what each one costs. */
public final class Menu {
    private final Map<String, Long> pricesCents = new HashMap<>();

    public void add(String drink, long priceCents) {
        if (priceCents <= 0) {
            throw new IllegalArgumentException("A price must be positive: " + drink);
        }
        pricesCents.put(drink, priceCents);
    }

    public long priceOf(String drink) {
        Long price = pricesCents.get(drink);
        if (price == null) {
            throw new IllegalArgumentException("Not on the menu: " + drink);
        }
        return price;
    }

    public List<String> drinks() {
        return pricesCents.keySet().stream().sorted().toList();
    }
}
