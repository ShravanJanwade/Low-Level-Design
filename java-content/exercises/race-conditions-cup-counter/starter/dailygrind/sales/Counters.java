package dailygrind.sales;

import java.util.Objects;
import java.util.function.Supplier;

/** Hands tests the counter to check. Leave this file as it is: the checks use it. */
public final class Counters {
    private static volatile Supplier<CupCounter> source = TillCounter::new;

    private Counters() {}

    /** A fresh, empty counter for one test. */
    public static CupCounter newCounter() {
        return source.get();
    }

    /** Lets the checks run your tests against other counters. */
    static void checkWith(Supplier<CupCounter> replacement) {
        source = Objects.requireNonNull(replacement, "replacement");
    }
}
