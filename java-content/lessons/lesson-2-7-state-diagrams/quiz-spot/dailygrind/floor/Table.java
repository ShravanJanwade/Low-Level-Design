package dailygrind.floor;

import java.util.Objects;

/** A table whose seat method breaks the diagram in three places. */
public final class Table {
    public enum Status {
        FREE,
        OCCUPIED,
        NEEDS_CLEANING
    }

    private final int number;
    private final int seats;
    private final Pager pager;
    private Status status = Status.FREE;

    public Table(int number, int seats, Pager pager) {
        this.number = number;
        this.seats = seats;
        this.pager = Objects.requireNonNull(pager, "pager");
    }

    public void seat(int partySize) {
        if (status == Status.OCCUPIED) {
            throw new IllegalStateException("Table " + number + " is taken");
        }
        pager.send("Table " + number + ": party of " + partySize);
        status = Status.OCCUPIED;
        if (partySize > seats) {
            throw new IllegalArgumentException("Too many people for table " + number);
        }
    }
}
