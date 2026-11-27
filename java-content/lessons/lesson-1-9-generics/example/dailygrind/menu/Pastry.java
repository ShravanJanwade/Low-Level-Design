package dailygrind.menu;

import java.util.Objects;

/** A pastry on the menu. The record's accessors implement MenuItem. */
public record Pastry(String name, long priceCents) implements MenuItem {
    public Pastry {
        Objects.requireNonNull(name, "name");
        if (priceCents < 0) {
            throw new IllegalArgumentException("price must not be negative");
        }
    }
}
