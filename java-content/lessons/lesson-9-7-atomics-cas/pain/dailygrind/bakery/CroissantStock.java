package dailygrind.bakery;

import java.util.concurrent.atomic.AtomicInteger;

/** Today's croissants, counted in an AtomicInteger so every single call is thread-safe. */
public final class CroissantStock {
    private final AtomicInteger left;

    public CroissantStock(int baked) {
        this.left = new AtomicInteger(baked);
    }

    /** How many croissants are in the case right now. */
    public int left() {
        return left.get();
    }

    /** Takes one croissant out of the case. */
    public void takeOne() {
        left.decrementAndGet();
    }
}
