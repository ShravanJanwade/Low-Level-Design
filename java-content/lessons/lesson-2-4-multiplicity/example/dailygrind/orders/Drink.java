package dailygrind.orders;

import java.util.Objects;

/** A drink on the menu. A drink knows nothing about the orders that include it. */
public record Drink(String name, long priceCents) {
    public Drink {
        Objects.requireNonNull(name, "name");
    }
}
