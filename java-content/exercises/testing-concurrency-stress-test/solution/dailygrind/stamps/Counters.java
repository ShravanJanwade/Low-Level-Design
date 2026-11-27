package dailygrind.stamps;

import java.util.Objects;
import java.util.function.Supplier;

/** Hands your stress test the counter to check. Leave this file as it is: the checks use it. */
public final class Counters {
    private static volatile Supplier<StampCounter> source = AtomicStampCounter::new;

    private Counters() {}

    /** A fresh counter for your test. Ask for a new one on every run of your test. */
    public static StampCounter counter() {
        return source.get();
    }

    /** Lets the checks run your tests against other counters. */
    static void checkWith(Supplier<StampCounter> replacement) {
        source = Objects.requireNonNull(replacement, "replacement");
    }
}
