package dailygrind.floor;

/** A café table. Its condition is three flags that any class can set. */
public class Table {
    private final int number;
    private boolean occupied;
    private boolean dirty;
    private boolean reserved;

    public Table(int number) {
        this.number = number;
    }

    public int number() {
        return number;
    }

    public boolean isOccupied() {
        return occupied;
    }

    public void setOccupied(boolean occupied) {
        this.occupied = occupied;
    }

    public boolean isDirty() {
        return dirty;
    }

    public void setDirty(boolean dirty) {
        this.dirty = dirty;
    }

    public boolean isReserved() {
        return reserved;
    }

    public void setReserved(boolean reserved) {
        this.reserved = reserved;
    }
}
