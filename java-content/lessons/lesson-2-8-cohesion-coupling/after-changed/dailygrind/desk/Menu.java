package dailygrind.desk;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/** The menu: which drinks Daily Grind sells, and what each one costs. */
public final class Menu {
    private final Map<String, Long> pricesCents = new HashMap<>();
    private final Set<String> retired = new HashSet<>();

    public void add(String drink, long priceCents) {
        if (priceCents <= 0) {
            throw new IllegalArgumentException("A price must be positive: " + drink);
        }
        pricesCents.put(drink, priceCents);
    }

    public void retire(String drink) {
        if (!pricesCents.containsKey(drink)) {
            throw new IllegalArgumentException("Not on the menu: " + drink);
        }
        retired.add(drink);
    }

    public long priceOf(String drink) {
        Long price = pricesCents.get(drink);
        if (price == null || retired.contains(drink)) {
            throw new IllegalArgumentException("Not on the menu: " + drink);
        }
        return price;
    }

    public List<String> drinks() {
        return pricesCents.keySet().stream()
                .filter(drink -> !retired.contains(drink))
                .sorted()
                .toList();
    }
}
