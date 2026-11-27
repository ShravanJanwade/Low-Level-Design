package dailygrind.catering;

import java.util.Objects;

/** One product the café sells, such as a latte: a leaf that holds nothing else. */
public record Product(String name, long priceCents) implements CateringItem {
    public Product {
        Objects.requireNonNull(name, "name");
        if (priceCents < 0) {
            throw new IllegalArgumentException("price must not be negative");
        }
    }

    @Override
    public int itemCount() {
        return 1;
    }
}
