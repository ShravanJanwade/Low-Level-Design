package dailygrind.shop;

import java.util.Objects;

/** A piece of brewing gear in the Daily Grind web shop. */
public record Product(String name, String brand, long priceCents, boolean inStock) {
    public Product {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(brand, "brand");
        if (priceCents < 0) {
            throw new IllegalArgumentException("a price cannot be negative");
        }
    }
}
