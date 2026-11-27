package dailygrind.cart;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;

/** Undo for the cart. It copies every field of Cart, one by one. */
public final class CartHistory {
    private final Deque<List<String>> savedItems = new ArrayDeque<>();
    private final Deque<String> savedCoupons = new ArrayDeque<>();
    private final Deque<Long> savedTips = new ArrayDeque<>();

    public void save(Cart cart) {
        savedItems.push(cart.items());
        savedCoupons.push(cart.couponCode());
        savedTips.push(cart.tipCents());
    }

    public boolean undo(Cart cart) {
        if (savedItems.isEmpty()) {
            return false;
        }
        cart.replaceItems(savedItems.pop());
        cart.setCouponCode(savedCoupons.pop());
        cart.setTipCents(savedTips.pop());
        return true;
    }
}
