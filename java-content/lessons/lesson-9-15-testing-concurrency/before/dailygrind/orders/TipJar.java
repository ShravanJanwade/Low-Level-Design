package dailygrind.orders;

import java.util.concurrent.atomic.LongAdder;

/** The tip jar every till drops tips into. Thread-safe: a LongAdder keeps the total. */
public final class TipJar {
    private final LongAdder cents = new LongAdder();

    public void add(long tipCents) {
        if (tipCents <= 0) {
            throw new IllegalArgumentException("A tip must be positive: " + tipCents);
        }
        cents.add(tipCents);
    }

    public long totalCents() {
        return cents.sum();
    }
}
