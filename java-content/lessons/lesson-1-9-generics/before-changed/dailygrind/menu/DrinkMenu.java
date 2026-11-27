package dailygrind.menu;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/** The drinks section of the menu. The other section is the same code with the types changed. */
public class DrinkMenu {
    private final List<Drink> drinks = new ArrayList<>();

    public void add(Drink drink) {
        drinks.add(drink);
    }

    public Optional<Drink> cheapest() {
        Drink best = null;
        for (Drink drink : drinks) {
            if (best == null || drink.priceCents() < best.priceCents()) {
                best = drink;
            }
        }
        return Optional.ofNullable(best);
    }

    public List<Drink> atMost(long maxCents) {
        List<Drink> result = new ArrayList<>();
        for (Drink drink : drinks) {
            if (drink.priceCents() <= maxCents) {
                result.add(drink);
            }
        }
        return result;
    }
}
