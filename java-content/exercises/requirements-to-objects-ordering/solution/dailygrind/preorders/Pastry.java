package dailygrind.preorders;

import java.util.Objects;

/** A pastry on the menu: a name and a price in cents. */
public record Pastry(String name, long priceCents) {
    public Pastry {
        Objects.requireNonNull(name, "name");
        if (priceCents < 0) {
            throw new IllegalArgumentException("priceCents must not be negative");
        }
    }
}
