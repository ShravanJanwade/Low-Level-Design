package dailygrind.numbers;

import java.util.concurrent.atomic.AtomicInteger;

/** Hands out order numbers for the tills it is given to: 1, 2, 3, and so on. */
public final class OrderNumbers {
    private final AtomicInteger last = new AtomicInteger();

    public int next() {
        return last.incrementAndGet();
    }
}
