package dailygrind.bookings;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

/** Books tables, and keeps every booking in a map of its own. */
public class BookingService {
    private final Map<String, Booking> bookings = new HashMap<>();

    public Booking book(String customer, int partySize, int tableNumber, LocalDate date) {
        for (Booking existing : bookings.values()) {
            if (existing.tableNumber() == tableNumber && existing.date().equals(date)) {
                throw new IllegalStateException("Table " + tableNumber + " is taken on " + date);
            }
        }
        Booking booking = new Booking("B-" + (bookings.size() + 1), customer, partySize, tableNumber, date);
        bookings.put(booking.id(), booking);
        return booking;
    }

    public void cancel(String id) {
        bookings.remove(id);
    }

    /** The report needs the bookings too, so it gets the map itself. */
    public Map<String, Booking> bookings() {
        return bookings;
    }
}
