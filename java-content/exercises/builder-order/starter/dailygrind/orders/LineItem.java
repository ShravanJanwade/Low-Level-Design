package dailygrind.orders;

import java.util.Objects;

/** One line of an order: what was ordered and what it costs. */
public record LineItem(String name, long priceCents) {
    public LineItem {
        Objects.requireNonNull(name, "name");
        if (name.isBlank()) {
            throw new IllegalArgumentException("an item needs a name");
        }
        if (priceCents < 0) {
            throw new IllegalArgumentException("a price must not be negative");
        }
    }
}
