package dailygrind.floor;

import java.util.Objects;

/** A café table that follows the table state diagram: free, occupied, needs cleaning. */
public final class Table {
    /** The states from the diagram, and nothing else. */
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
        if (seats < 1) {
            throw new IllegalArgumentException("A table needs at least one seat");
        }
        this.number = number;
        this.seats = seats;
        this.pager = Objects.requireNonNull(pager, "pager");
    }

    public Status status() {
        return status;
    }

    /** seat [party fits] / page a server: Free to Occupied. */
    public void seat(int partySize) {
        requireStatus(Status.FREE, "seat");
        if (partySize > seats) {
            throw new IllegalArgumentException(
                    "Table " + number + " seats " + seats + ", not " + partySize);
        }
        pager.send("Table " + number + ": party of " + partySize + ", please take the order");
        status = Status.OCCUPIED;
    }

    /** leave / page a busser: Occupied to Needs cleaning. */
    public void leave() {
        requireStatus(Status.OCCUPIED, "leave");
        pager.send("Table " + number + " needs cleaning");
        status = Status.NEEDS_CLEANING;
    }

    /** clean: Needs cleaning to Free. */
    public void clean() {
        requireStatus(Status.NEEDS_CLEANING, "clean");
        status = Status.FREE;
    }

    private void requireStatus(Status expected, String event) {
        if (status != expected) {
            throw new IllegalStateException(
                    "Cannot " + event + ": table " + number + " is " + status);
        }
    }
}
