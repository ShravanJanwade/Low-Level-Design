package dailygrind.floor;

/** Seats and clears tables, checking whichever flags it remembers to check. */
public class Host {
    public void seat(Table table) {
        if (table.isOccupied()) {
            throw new IllegalStateException("Table " + table.number() + " is taken");
        }
        table.setOccupied(true);
    }

    public void clear(Table table) {
        table.setOccupied(false);
        table.setDirty(true);
    }

    public void clean(Table table) {
        table.setDirty(false);
    }
}
