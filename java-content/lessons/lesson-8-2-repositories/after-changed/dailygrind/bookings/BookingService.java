package dailygrind.bookings;

import java.time.LocalDate;
import java.util.Objects;

/** Books and cancels tables. It asks the repository for bookings and never sees how they are stored. */
public final class BookingService {
    private final BookingRepository bookings;

    public BookingService(BookingRepository bookings) {
        this.bookings = Objects.requireNonNull(bookings, "bookings");
    }

    public Booking book(String customer, int partySize, int tableNumber, LocalDate date) {
        boolean taken = bookings.findByDate(date).stream().anyMatch(b -> b.tableNumber() == tableNumber);
        if (taken) {
            throw new IllegalStateException("Table " + tableNumber + " is taken on " + date);
        }
        Booking booking = new Booking(bookings.nextId(), customer, partySize, tableNumber, date);
        bookings.save(booking);
        return booking;
    }

    public void cancel(String id) {
        if (!bookings.delete(id)) {
            throw new IllegalArgumentException("No booking " + id);
        }
    }
}
