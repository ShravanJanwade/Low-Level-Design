package dailygrind.catering;

import java.util.Objects;

/** One product the café sells, such as a latte, with its price in cents. */
public record Product(String name, long priceCents) {
    public Product {
        Objects.requireNonNull(name, "name");
        if (priceCents < 0) {
            throw new IllegalArgumentException("price must not be negative");
        }
    }
}
