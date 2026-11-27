package dailygrind.orders;

import java.util.Set;

/** Makes drinks. It keeps no state, so many threads can share one kitchen. */
public final class Kitchen {
    private static final Set<String> RECIPES = Set.of("latte", "mocha", "flat white", "tea");

    /** Makes one order and returns its ticket; a drink with no recipe fails. */
    public String prepare(Order order) {
        if (!RECIPES.contains(order.drink())) {
            throw new IllegalArgumentException("No recipe for " + order.drink());
        }
        return "#" + order.number() + " " + order.drink();
    }
}
