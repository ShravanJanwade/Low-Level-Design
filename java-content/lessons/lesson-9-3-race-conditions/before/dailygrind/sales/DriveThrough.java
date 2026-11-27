package dailygrind.sales;

import java.util.Objects;

/** The drive-through window. */
public final class DriveThrough {
    private final CupCounter counter;

    public DriveThrough(CupCounter counter) {
        this.counter = Objects.requireNonNull(counter, "counter");
    }

    /** Rings up one coffee handed through the window. */
    public void sellCoffee() {
        counter.setCups(counter.getCups() + 1);
    }
}
