package dailygrind.cart;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;

/** Keeps a cart's snapshots for undo. It stores them but cannot look inside. */
public final class CartHistory {
    private final Deque<Cart.Snapshot> undoStack = new ArrayDeque<>();

    public void save(Cart cart) {
        undoStack.push(cart.save());
    }

    public boolean undo(Cart cart) {
        Objects.requireNonNull(cart, "cart");
        if (undoStack.isEmpty()) {
            return false;
        }
        cart.restore(undoStack.pop());
        return true;
    }
}
