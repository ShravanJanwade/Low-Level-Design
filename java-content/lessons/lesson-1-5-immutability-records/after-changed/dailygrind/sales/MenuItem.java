package dailygrind.sales;

import java.util.Objects;

/** A drink and its price at one moment. A new price means a new MenuItem. */
public record MenuItem(String name, long priceCents, boolean vegan) {
    public MenuItem {
        Objects.requireNonNull(name, "name");
        if (name.isBlank()) {
            throw new IllegalArgumentException("name must not be blank");
        }
        if (priceCents < 0) {
            throw new IllegalArgumentException("price must not be negative: " + priceCents);
        }
    }

    public MenuItem withPriceCents(long newPriceCents) {
        return new MenuItem(name, newPriceCents, vegan);
    }
}
