package dailygrind.numbers;

import java.util.concurrent.atomic.AtomicInteger;

/** Eager: built when the class is initialized, so it is thread-safe with no locking at all. */
public final class EagerOrderNumbers {
    private static final EagerOrderNumbers INSTANCE = new EagerOrderNumbers();

    private final AtomicInteger last = new AtomicInteger();

    private EagerOrderNumbers() {}

    public static EagerOrderNumbers getInstance() {
        return INSTANCE;
    }

    public int next() {
        return last.incrementAndGet();
    }
}
