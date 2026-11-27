package dailygrind.menu;

import java.util.Objects;

/** A drink on the menu. The record's accessors implement MenuItem. */
public record Drink(String name, long priceCents) implements MenuItem {
    public Drink {
        Objects.requireNonNull(name, "name");
        if (priceCents < 0) {
            throw new IllegalArgumentException("price must not be negative");
        }
    }
}
