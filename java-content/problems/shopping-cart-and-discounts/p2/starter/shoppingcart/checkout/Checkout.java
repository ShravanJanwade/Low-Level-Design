package shoppingcart.checkout;

import shoppingcart.cart.Cart;
import shoppingcart.discount.Discount;

/** Part 2: prices a cart with the discount the shop is running today. */
public final class Checkout {

    public Checkout(Discount discount) {
        throw new UnsupportedOperationException("Part 2: keep the discount; Discount.NONE means no offer");
    }

    /** The receipt for this cart. The cart itself does not change. */
    public Receipt total(Cart cart) {
        throw new UnsupportedOperationException("Part 2: ask the discount for its savings and build the receipt");
    }
}
