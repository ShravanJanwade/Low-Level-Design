package dailygrind.numbers;

import java.util.concurrent.atomic.AtomicInteger;

/** A lazy singleton with an unguarded getInstance(). */
public final class OrderNumbers {
    private static OrderNumbers instance;

    private final AtomicInteger last = new AtomicInteger();

    private OrderNumbers() {}

    public static OrderNumbers getInstance() {
        if (instance == null) {
            instance = new OrderNumbers();
        }
        return instance;
    }

    public int next() {
        return last.incrementAndGet();
    }
}
