package dailygrind.board;

import java.util.Objects;

/** Rings up drinks and counts each one on the shared tally. */
public final class Till {
    private final DrinkTally tally;

    public Till(DrinkTally tally) {
        this.tally = Objects.requireNonNull(tally, "tally");
    }

    /** Counts one more order of the drink. */
    public void ring(String drink) {
        tally.record(drink);
    }
}
