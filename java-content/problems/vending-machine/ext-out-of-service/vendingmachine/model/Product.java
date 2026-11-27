package vendingmachine.model;

import java.util.Objects;

/** Something the machine sells, priced in cents. Prices are multiples of 5, so change is always possible. */
public record Product(String name, long priceCents) {
    private static final long SMALLEST_COIN_CENTS = 5;

    public Product {
        Objects.requireNonNull(name, "name");
        if (name.isBlank()) {
            throw new IllegalArgumentException("A product needs a name");
        }
        if (priceCents <= 0 || priceCents % SMALLEST_COIN_CENTS != 0) {
            throw new IllegalArgumentException("A price must be a positive multiple of 5 cents, got " + priceCents);
        }
    }
}
