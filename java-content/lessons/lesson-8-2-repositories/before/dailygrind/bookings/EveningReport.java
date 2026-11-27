package dailygrind.bookings;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/** The host's sheet for one evening, read straight out of the service's map. */
public class EveningReport {
    private final BookingService service;

    public EveningReport(BookingService service) {
        this.service = service;
    }

    public List<String> linesFor(LocalDate date) {
        List<Booking> evening = new ArrayList<>();
        for (Booking booking : service.bookings().values()) {
            if (booking.date().equals(date)) {
                evening.add(booking);
            }
        }
        evening.sort(Comparator.comparingInt(Booking::tableNumber));
        List<String> lines = new ArrayList<>();
        for (Booking booking : evening) {
            lines.add("table " + booking.tableNumber() + ": " + booking.id() + " " + booking.customer());
        }
        return lines;
    }
}
