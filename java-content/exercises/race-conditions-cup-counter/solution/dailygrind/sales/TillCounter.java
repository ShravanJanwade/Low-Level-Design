package dailygrind.sales;

import java.util.concurrent.atomic.AtomicInteger;

/** The café's cup counter: each sale is one atomic increment, so no till's sale is lost. */
public final class TillCounter implements CupCounter {
    private final AtomicInteger cups = new AtomicInteger();

    @Override
    public void record() {
        cups.incrementAndGet();
    }

    @Override
    public int total() {
        return cups.get();
    }
}
