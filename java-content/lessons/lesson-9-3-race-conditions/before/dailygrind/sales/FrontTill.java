package dailygrind.sales;

import java.util.Objects;

/** The till at the front counter. */
public final class FrontTill {
    private final CupCounter counter;

    public FrontTill(CupCounter counter) {
        this.counter = Objects.requireNonNull(counter, "counter");
    }

    /** Rings up one coffee. */
    public void sellCoffee() {
        counter.setCups(counter.getCups() + 1);
    }
}
