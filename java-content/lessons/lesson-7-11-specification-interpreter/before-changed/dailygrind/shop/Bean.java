package dailygrind.shop;

import java.util.Objects;

/** A bag of coffee beans in the Daily Grind web shop. */
public record Bean(String name, String origin, long priceCents, boolean inStock, boolean decaf) {
    public Bean {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(origin, "origin");
        if (priceCents < 0) {
            throw new IllegalArgumentException("a price cannot be negative");
        }
    }
}
