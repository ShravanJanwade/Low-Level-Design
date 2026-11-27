package dailygrind.numbers;

import java.util.concurrent.atomic.AtomicInteger;

/** The one order-number counter every till shares: a lazy, thread-safe singleton. */
public final class OrderNumbers {
    private final AtomicInteger last = new AtomicInteger();

    private OrderNumbers() {}

    /** Holds the instance. The JVM builds it the first time Holder is used, exactly once. */
    private static final class Holder {
        private static final OrderNumbers INSTANCE = new OrderNumbers();
    }

    public static OrderNumbers getInstance() {
        return Holder.INSTANCE;
    }

    public int next() {
        return last.incrementAndGet();
    }
}
