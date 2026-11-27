package dailygrind.numbers;

import java.util.concurrent.atomic.AtomicInteger;

/** Lazy and synchronized: simple and safe, but every call takes the class lock. */
public final class SynchronizedOrderNumbers {
    // Guarded by the class lock, SynchronizedOrderNumbers.class.
    private static SynchronizedOrderNumbers instance;

    private final AtomicInteger last = new AtomicInteger();

    private SynchronizedOrderNumbers() {}

    public static synchronized SynchronizedOrderNumbers getInstance() {
        if (instance == null) {
            instance = new SynchronizedOrderNumbers();
        }
        return instance;
    }

    public int next() {
        return last.incrementAndGet();
    }
}
