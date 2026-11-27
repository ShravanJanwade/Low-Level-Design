package dailygrind.board;

import java.util.Objects;

/** The screen above the espresso machine: how many of each drink have been ordered. */
public final class BaristaBoard {
    private final DrinkTally tally;

    public BaristaBoard(DrinkTally tally) {
        this.tally = Objects.requireNonNull(tally, "tally");
    }

    /** Every drink and its count, sorted by name. */
    public String render() {
        return tally.snapshot().toString();
    }
}
