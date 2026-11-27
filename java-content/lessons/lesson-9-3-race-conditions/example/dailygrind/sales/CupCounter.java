package dailygrind.sales;

import java.util.concurrent.atomic.AtomicInteger;

/** Counts the cups the café sells today. Safe for every till to share. */
public final class CupCounter {
    private final AtomicInteger cups = new AtomicInteger();

    /** Records one cup sold, as one indivisible read-modify-write. */
    public void record() {
        cups.incrementAndGet();
    }

    public int total() {
        return cups.get();
    }
}
