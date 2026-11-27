package dailygrind.floor;

/** A café table whose status follows the table state diagram. */
public final class Table {
    /** The states from the diagram. */
    public enum Status {
        FREE,
        RESERVED,
        OCCUPIED,
        NEEDS_CLEANING
    }

    private final int number;
    private Status status = Status.FREE;

    public Table(int number) {
        this.number = number;
    }

    public int number() {
        return number;
    }

    public Status status() {
        return status;
    }

    public void reserve() {
        requireStatus(Status.FREE, "reserve");
        status = Status.RESERVED;
    }

    public void seat() {
        if (status != Status.RESERVED) {
            requireStatus(Status.FREE, "seat");
        }
        status = Status.OCCUPIED;
    }

    public void leave() {
        requireStatus(Status.OCCUPIED, "leave");
        status = Status.NEEDS_CLEANING;
    }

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
