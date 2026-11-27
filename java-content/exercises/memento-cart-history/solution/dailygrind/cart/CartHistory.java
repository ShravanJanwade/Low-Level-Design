package dailygrind.cart;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;

/** Keeps a cart's most recent snapshots, up to a limit, so changes can be undone. */
public final class CartHistory {
    private final int limit;
    private final Deque<Cart.Snapshot> snapshots = new ArrayDeque<>();

    public CartHistory(int limit) {
        if (limit < 1) {
            throw new IllegalArgumentException("keep at least one snapshot");
        }
        this.limit = limit;
    }

    /** Saves a snapshot of the cart. When more than limit are kept, the oldest one is dropped. */
    public void save(Cart cart) {
        snapshots.push(cart.save());
        if (snapshots.size() > limit) {
            snapshots.removeLast();
        }
    }

    /** Restores the newest snapshot and forgets it; returns false when there is nothing to undo. */
    public boolean undo(Cart cart) {
        Objects.requireNonNull(cart, "cart");
        if (snapshots.isEmpty()) {
            return false;
        }
        cart.restore(snapshots.pop());
        return true;
    }

    /** How many snapshots are kept right now. */
    public int size() {
        return snapshots.size();
    }
}
