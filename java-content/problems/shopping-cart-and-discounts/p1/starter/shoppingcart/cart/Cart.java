package shoppingcart.cart;

import java.util.List;
import shoppingcart.model.LineItem;
import shoppingcart.model.Product;

/** What a customer is about to buy: one line per product, in the order they were first added. */
public final class Cart {

    /** Adds this many of the product. The same product again adds to its line. */
    public void add(Product product, int quantity) {
        throw new UnsupportedOperationException("Part 1: add a line, or add to the line with the same SKU");
    }

    /** Sets the quantity of a product already in the cart. Zero removes its line. */
    public void changeQuantity(String sku, int quantity) {
        throw new UnsupportedOperationException("Part 1: replace the line's quantity, or remove it at zero");
    }

    /** Takes a product's line out of the cart. */
    public void remove(String sku) {
        throw new UnsupportedOperationException("Part 1: remove the line");
    }

    /** The lines, in the order their products were first added. Callers cannot change them. */
    public List<LineItem> items() {
        throw new UnsupportedOperationException("Part 1: return the lines, read-only, in the order they were added");
    }

    /** How many units in all, such as 3 for two croissants and a loaf. */
    public int itemCount() {
        throw new UnsupportedOperationException("Part 1: add up the quantities");
    }

    /** Every line's total added up, in cents. */
    public long subtotalCents() {
        throw new UnsupportedOperationException("Part 1: add up the line totals, refusing to overflow");
    }
}
