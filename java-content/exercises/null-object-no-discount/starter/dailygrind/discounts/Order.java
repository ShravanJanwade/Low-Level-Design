package dailygrind.discounts;

/** An order's subtotal and the discount that applies to it. Today the discount may be null. */
public record Order(long subtotalCents, Discount discount) {
    public Order {
        if (subtotalCents < 0) {
            throw new IllegalArgumentException("a subtotal cannot be negative");
        }
    }
}
