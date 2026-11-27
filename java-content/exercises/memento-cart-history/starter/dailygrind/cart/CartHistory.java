package dailygrind.cart;

/** Keeps a cart's most recent snapshots, up to a limit, so changes can be undone. */
public final class CartHistory {
    private final int limit;

    public CartHistory(int limit) {
        if (limit < 1) {
            throw new IllegalArgumentException("keep at least one snapshot");
        }
        this.limit = limit;
    }

    /** Saves a snapshot of the cart. When more than limit are kept, the oldest one is dropped. */
    public void save(Cart cart) {
        throw new UnsupportedOperationException("Keep cart.save() on a stack and drop the oldest snapshot past the limit");
    }

    /** Restores the newest snapshot and forgets it; returns false when there is nothing to undo. */
    public boolean undo(Cart cart) {
        throw new UnsupportedOperationException("Restore the newest snapshot, or return false when there is none");
    }

    /** How many snapshots are kept right now. */
    public int size() {
        throw new UnsupportedOperationException("Return how many snapshots are kept");
    }
}
