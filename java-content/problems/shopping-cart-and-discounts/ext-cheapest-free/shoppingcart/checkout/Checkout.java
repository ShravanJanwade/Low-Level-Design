package shoppingcart.checkout;

import java.util.List;
import java.util.Objects;
import shoppingcart.cart.Cart;
import shoppingcart.discount.Discount;
import shoppingcart.discount.Saving;
import shoppingcart.model.LineItem;

/** Prices a cart with the discount the shop is running today. */
public final class Checkout {
    private final Discount discount;

    public Checkout(Discount discount) {
        this.discount = Objects.requireNonNull(discount, "discount");
    }

    /** The receipt for this cart. The cart itself does not change. */
    public Receipt total(Cart cart) {
        List<LineItem> items = cart.items();
        long subtotal = cart.subtotalCents();
        Receipt receipt = new Receipt(items, subtotal, discount.savingsOn(items));
        if (receipt.savedCents() > subtotal) {
            throw new IllegalStateException("The discount saves " + receipt.savedCents() + " cents on a subtotal of " + subtotal);
        }
        return receipt;
    }
}
