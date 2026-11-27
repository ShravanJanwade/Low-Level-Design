package shoppingcart.model;

/** One line of the cart: a product and how many of it. */
public record LineItem(Product product, int quantity) {

    /** The price times the quantity, in cents. Throws ArithmeticException rather than wrap around. */
    public long totalCents() {
        throw new UnsupportedOperationException("Part 1: multiply the price by the quantity, refusing to overflow; check the quantity too");
    }
}
