package dailygrind.bookings;

/** One upstairs table: its number and how many people it seats. */
public record Table(int number, int seats) {
    public Table {
        if (number < 1 || seats < 1) {
            throw new IllegalArgumentException("Table numbers and seats start at 1, got " + number + " and " + seats);
        }
    }

    /** True when a party of this size fits around the table. */
    public boolean fits(int partySize) {
        return partySize <= seats;
    }
}
