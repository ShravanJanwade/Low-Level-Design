package dailygrind.stations;

/** A numbered table in the café. */
public final class Table {
    private final int number;

    public Table(int number) {
        this.number = number;
    }

    public int number() {
        return number;
    }
}
