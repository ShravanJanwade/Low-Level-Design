package dailygrind.orders;

import java.util.concurrent.atomic.AtomicInteger;

/** Hands out order numbers to every till at once. Thread-safe: one atomic counter, no lock. */
public final class OrderNumbers {
    private final AtomicInteger last = new AtomicInteger();

    /** The next order number: 1, 2, 3 and so on, never the same twice. */
    public int next() {
        return last.incrementAndGet();
    }

    /** How many numbers have been handed out so far. */
    public int issued() {
        return last.get();
    }
}
