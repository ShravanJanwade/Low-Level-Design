package dailygrind.bakery;

import java.util.concurrent.atomic.AtomicInteger;

/** Today's croissants: every seller takes from one case, and the count never goes below zero. */
public final class CroissantStock {
    private final AtomicInteger left;

    public CroissantStock(int baked) {
        if (baked < 0) {
            throw new IllegalArgumentException("Cannot bake a negative number of croissants: " + baked);
        }
        this.left = new AtomicInteger(baked);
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
            // Another seller changed the count since we looked, so look again.
        }
    }

    /** Puts a fresh batch in the case and returns the new count. */
    public int bake(int count) {
        if (count < 1) {
            throw new IllegalArgumentException("A batch needs at least one croissant: " + count);
        }
        return left.addAndGet(count);
    }

    /** How many croissants are in the case right now. */
    public int left() {
        return left.get();
    }
}
