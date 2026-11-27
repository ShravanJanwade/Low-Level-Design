package fooddelivery.model;

import java.util.Objects;

/** One dish a restaurant sells, at its price in cents. */
public record MenuItem(String id, String name, long priceCents) {
    public MenuItem {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(name, "name");
        if (priceCents < 0) {
            throw new IllegalArgumentException("A price cannot be negative, got " + priceCents);
        }
    }
}
