package dailygrind.numbers;

import java.util.concurrent.atomic.AtomicInteger;

/** Double-checked locking: locks only while the instance is missing, and needs volatile. */
public final class DoubleCheckedOrderNumbers {
    // volatile: other threads see the reference only after the constructor has finished.
    private static volatile DoubleCheckedOrderNumbers instance;

    private final AtomicInteger last = new AtomicInteger();

    private DoubleCheckedOrderNumbers() {}

    public static DoubleCheckedOrderNumbers getInstance() {
        DoubleCheckedOrderNumbers local = instance;
        if (local == null) {
            synchronized (DoubleCheckedOrderNumbers.class) {
                local = instance;
                if (local == null) {
                    local = new DoubleCheckedOrderNumbers();
                    instance = local;
                }
            }
        }
        return local;
    }

    public int next() {
        return last.incrementAndGet();
    }
}
