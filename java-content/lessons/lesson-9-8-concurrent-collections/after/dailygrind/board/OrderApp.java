package dailygrind.board;

import java.util.Objects;

/** Takes orders from the phone app and counts them on the shared tally. */
public final class OrderApp {
    private final DrinkTally tally;

    public OrderApp(DrinkTally tally) {
        this.tally = Objects.requireNonNull(tally, "tally");
    }

    /** Counts one more order of the drink. */
    public void order(String drink) {
        tally.record(drink);
    }
}
