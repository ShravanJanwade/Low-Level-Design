package vendingmachine;

import java.util.Objects;

/** A product in one slot, priced in whole cents. */
public record Product(String code, String name, long priceCents) {
    public Product {
        Objects.requireNonNull(code, "code");
        Objects.requireNonNull(name, "name");
        if (priceCents <= 0) {
            throw new IllegalArgumentException("price must be positive: " + priceCents);
        }
    }
}
