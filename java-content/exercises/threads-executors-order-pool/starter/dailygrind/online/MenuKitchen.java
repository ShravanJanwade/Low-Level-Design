package dailygrind.online;

import java.util.Set;

/** The café's kitchen: it knows four recipes and fails for any other drink. */
public final class MenuKitchen implements Kitchen {
    private static final Set<String> RECIPES = Set.of("latte", "mocha", "flat white", "tea");

    @Override
    public String prepare(Order order) {
        if (!RECIPES.contains(order.drink())) {
            throw new IllegalArgumentException("No recipe for " + order.drink());
        }
        return "#" + order.number() + " " + order.drink();
    }
}
