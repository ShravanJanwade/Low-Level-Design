package shoppingcart.model;

import java.util.Objects;

/** One line of the cart: a product and how many of it. */
public record LineItem(Product product, int quantity) {

    public LineItem {
        Objects.requireNonNull(product, "product");
        if (quantity < 1) {
            throw new IllegalArgumentException("A quantity must be at least 1, got " + quantity);
        }
    }

    /** The price times the quantity, in cents. Throws ArithmeticException rather than wrap around. */
    public long totalCents() {
        return Math.multiplyExact(product.priceCents(), (long) quantity);
    }
}
