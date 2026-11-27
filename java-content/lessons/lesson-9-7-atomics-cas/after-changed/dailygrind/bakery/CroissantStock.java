package dailygrind.bakery;

import java.util.concurrent.atomic.AtomicInteger;

/** Today's croissants: checking and taking happen in one compare-and-set, so no croissant sells twice. */
public final class CroissantStock {
    private static final int KEEP_FOR_WINDOW = 1;

    private final AtomicInteger left;

    public CroissantStock(int baked) {
        this.left = new AtomicInteger(baked);
    }

    /** How many croissants are in the case right now. */
    public int left() {
        return left.get();
    }

    /** Takes one croissant, keeping the last one for the window display; false when it cannot. */
    public boolean trySell() {
        while (true) {
            int seen = left.get();
            if (seen <= KEEP_FOR_WINDOW) {
                return false;
            }
            if (left.compareAndSet(seen, seen - 1)) {
                return true;
            }
        }
    }
}
