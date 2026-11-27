package dailygrind.bookings;

import java.time.LocalDate;
import java.util.List;
import java.util.Objects;

/** The host's sheet for one evening, one line per booked table. */
public final class EveningReport {
    private final BookingRepository bookings;

    public EveningReport(BookingRepository bookings) {
        this.bookings = Objects.requireNonNull(bookings, "bookings");
    }

    public List<String> linesFor(LocalDate date) {
        return bookings.findByDate(date).stream()
                .map(b -> "table " + b.tableNumber() + ": " + b.id() + " " + b.customer())
                .toList();
    }
}
