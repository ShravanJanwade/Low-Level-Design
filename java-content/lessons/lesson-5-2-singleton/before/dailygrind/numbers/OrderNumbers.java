package dailygrind.numbers;

import java.util.concurrent.atomic.AtomicInteger;

/** The one order-number counter, shared by every till through getInstance(). */
public final class OrderNumbers {
    private static final OrderNumbers INSTANCE = new OrderNumbers();

    private final AtomicInteger last = new AtomicInteger();

    private OrderNumbers() {}

    public static OrderNumbers getInstance() {
        return INSTANCE;
    }

    public int next() {
        return last.incrementAndGet();
    }
}
