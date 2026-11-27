package dailygrind.menu;

import java.util.Objects;

/** Counts sales. It is the only class that knows how sales are stored. */
public final class SalesLedger {
    private int total;

    public void record(Drink drink) {
        Objects.requireNonNull(drink, "drink");
        total++;
    }

    public int total() {
        return total;
    }
}
