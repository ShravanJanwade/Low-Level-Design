package dailygrind.floor;

/** The same table, with each event written as an exhaustive switch expression. */
public final class Table {
    public enum Status {
        FREE,
        OCCUPIED,
        NEEDS_CLEANING
    }

    private final int number;
    private Status status = Status.FREE;

    public Table(int number) {
        this.number = number;
    }

    public Status status() {
        return status;
    }

    public void seat() {
        status = switch (status) {
            case FREE -> Status.OCCUPIED;
            case OCCUPIED, NEEDS_CLEANING -> throw rejected("seat");
        };
    }

    public void leave() {
        status = switch (status) {
            case OCCUPIED -> Status.NEEDS_CLEANING;
            case FREE, NEEDS_CLEANING -> throw rejected("leave");
        };
    }

    public void clean() {
        status = switch (status) {
            case NEEDS_CLEANING -> Status.FREE;
            case FREE, OCCUPIED -> throw rejected("clean");
        };
    }

    private IllegalStateException rejected(String event) {
        return new IllegalStateException("Cannot " + event + ": table " + number + " is " + status);
    }
}
