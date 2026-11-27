package dailygrind.sales;

import java.util.Objects;

/** The drive-through window. */
public final class DriveThrough {
    private final CupCounter counter;

    public DriveThrough(CupCounter counter) {
        this.counter = Objects.requireNonNull(counter, "counter");
    }

    /** Rings up one coffee, and must remember the same lock as every other till. */
    public void sellCoffee() {
        synchronized (counter) {
            counter.setCups(counter.getCups() + 1);
        }
    }
}
