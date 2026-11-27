package dailygrind.numbers;

import java.util.concurrent.atomic.AtomicInteger;

/** An enum singleton: Java makes the one constant, and serialization or reflection cannot make another. */
public enum EnumOrderNumbers {
    INSTANCE;

    private final AtomicInteger last = new AtomicInteger();

    public int next() {
        return last.incrementAndGet();
    }
}
