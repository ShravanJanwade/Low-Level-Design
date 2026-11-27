package dailygrind.bookings.model;

/** One upstairs table: its number and how many people it seats. */
public record Table(int number, int seats) {
    public Table {
        if (number < 1) {
            throw new IllegalArgumentException("Table numbers start at 1, got " + number);
        }
        if (seats < 1) {
            throw new IllegalArgumentException("A table seats at least one person, got " + seats);
        }
    }

    /** True when a party of this size fits around the table. */
    public boolean fits(int partySize) {
        return partySize <= seats;
    }
}
