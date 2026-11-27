package dailygrind.discounts;

import java.util.Objects;

/** An order's subtotal and the discount that applies to it, which is never null. */
public record Order(long subtotalCents, Discount discount) {
    public Order {
        if (subtotalCents < 0) {
            throw new IllegalArgumentException("a subtotal cannot be negative");
        }
        Objects.requireNonNull(discount, "discount");
    }
}
