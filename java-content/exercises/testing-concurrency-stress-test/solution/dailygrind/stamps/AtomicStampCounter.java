package dailygrind.stamps;

import java.util.concurrent.atomic.AtomicInteger;

/** The real counter: one AtomicInteger, so stamps added at the same moment are never lost. */
public final class AtomicStampCounter implements StampCounter {
    private final AtomicInteger count = new AtomicInteger();

    @Override
    public void increment() {
        count.incrementAndGet();
    }

    @Override
    public int count() {
        return count.get();
    }
}
