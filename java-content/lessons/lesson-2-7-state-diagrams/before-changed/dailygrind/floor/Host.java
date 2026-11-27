package dailygrind.floor;

/** Seats, clears and cleans tables, checking the flags before each change. */
public class Host {
    public void reserve(Table table) {
        if (table.isOccupied() || table.isDirty() || table.isReserved()) {
            throw new IllegalStateException("Table " + table.number() + " is not free");
        }
        table.setReserved(true);
    }

    public void seat(Table table) {
        if (table.isOccupied() || table.isDirty()) {
            throw new IllegalStateException("Table " + table.number() + " is not free");
        }
        table.setReserved(false);
        table.setOccupied(true);
    }

    public void clear(Table table) {
        if (!table.isOccupied()) {
            throw new IllegalStateException("Nobody is at table " + table.number());
        }
        table.setOccupied(false);
        table.setDirty(true);
    }

    public void clean(Table table) {
        if (!table.isDirty()) {
            throw new IllegalStateException("Table " + table.number() + " is already clean");
        }
        table.setDirty(false);
    }
}
