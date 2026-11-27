package dailygrind.floor;

/** A café table. Its condition is two flags that any class can set. */
public class Table {
    private final int number;
    private boolean occupied;
    private boolean dirty;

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
}
