package dailygrind.sales;

import java.util.concurrent.atomic.AtomicInteger;

/** Today's cup count, shared by every till. It changes its own number; callers only ask. */
public final class CupCounter {
    private final AtomicInteger cups = new AtomicInteger();

    /** Records one cup sold, now as one indivisible step. */
    public void record() {
        cups.incrementAndGet();
    }

    public int total() {
        return cups.get();
    }
}
