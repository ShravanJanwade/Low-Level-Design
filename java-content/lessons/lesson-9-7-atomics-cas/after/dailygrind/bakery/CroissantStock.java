package dailygrind.bakery;

import java.util.concurrent.atomic.AtomicInteger;

/** Today's croissants: checking and taking happen in one compare-and-set, so no croissant sells twice. */
public final class CroissantStock {
    private final AtomicInteger left;

    public CroissantStock(int baked) {
        this.left = new AtomicInteger(baked);
    }

    /** How many croissants are in the case right now. */
    public int left() {
        return left.get();
    }

    /** Takes one croissant if the case is not empty; false when it is. */
    public boolean trySell() {
        while (true) {
            int seen = left.get();
            if (seen == 0) {
                return false;
            }
            if (left.compareAndSet(seen, seen - 1)) {
                return true;
            }
        }
    }
}
