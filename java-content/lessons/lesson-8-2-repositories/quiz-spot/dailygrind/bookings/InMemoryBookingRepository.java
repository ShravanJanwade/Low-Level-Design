package dailygrind.bookings;

import java.util.HashMap;
import java.util.Map;

/** Keeps bookings in memory, with a few shortcuts that will bite later. */
public final class InMemoryBookingRepository {
    private final Map<String, Booking> bookings = new HashMap<>();

    public String nextId() {
        return "B-" + (bookings.size() + 1);
    }

    public void save(Booking booking) {
        if (booking.partySize() > 8) {
            throw new IllegalArgumentException("Parties of more than eight must call us");
        }
        bookings.put(booking.id(), booking);
    }

    public Booking findById(String id) {
        return bookings.get(id);
    }

    public Map<String, Booking> findAll() {
        return bookings;
    }
}
