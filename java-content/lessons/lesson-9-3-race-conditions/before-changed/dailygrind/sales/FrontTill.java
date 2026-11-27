package dailygrind.sales;

import java.util.Objects;

/** The till at the front counter. */
public final class FrontTill {
    private final CupCounter counter;

    public FrontTill(CupCounter counter) {
        this.counter = Objects.requireNonNull(counter, "counter");
    }

    /** Rings up one coffee, holding the counter's lock across the read and the write. */
    public void sellCoffee() {
        synchronized (counter) {
            counter.setCups(counter.getCups() + 1);
        }
    }
}
