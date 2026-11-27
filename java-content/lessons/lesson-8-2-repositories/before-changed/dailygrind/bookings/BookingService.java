package dailygrind.bookings;

import java.time.LocalDate;

/** Books tables, and keeps every booking as a row in the till's database. */
public class BookingService {
    private final TillDatabase database;

    public BookingService(TillDatabase database) {
        this.database = database;
    }

    public Booking book(String customer, int partySize, int tableNumber, LocalDate date) {
        for (String row : database.rows("bookings")) {
            String[] columns = row.split(";");
            if (Integer.parseInt(columns[3]) == tableNumber && LocalDate.parse(columns[4]).equals(date)) {
                throw new IllegalStateException("Table " + tableNumber + " is taken on " + date);
            }
        }
        String id = "B-" + database.nextValue("booking_ids");
        Booking booking = new Booking(id, customer, partySize, tableNumber, date);
        database.put("bookings", id, id + ";" + customer + ";" + partySize + ";" + tableNumber + ";" + date);
        return booking;
    }

    public void cancel(String id) {
        database.delete("bookings", id);
    }

    /** The report needs the bookings too, so it gets the database itself. */
    public TillDatabase database() {
        return database;
    }
}
