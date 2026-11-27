package dailygrind.numbers;

import java.util.concurrent.atomic.AtomicInteger;

/** Hands out order numbers so the barista can call them out: 1, 2, 3, and so on. */
public final class OrderNumbers {
    private final AtomicInteger last = new AtomicInteger();

    public int next() {
        return last.incrementAndGet();
    }
}
