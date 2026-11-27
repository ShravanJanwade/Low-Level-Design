package dailygrind.bookings.repository;

import dailygrind.bookings.model.Booking;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Keeps bookings in a map in memory: enough for a demo, an interview and the tests. */
public final class InMemoryBookingRepository implements BookingRepository {
    private final Map<String, Booking> bookings = new LinkedHashMap<>();
    private long lastId;

    @Override
    public String nextId() {
        lastId++;
        return "B-" + lastId;
    }

    @Override
    public void save(Booking booking) {
        bookings.put(booking.id(), booking);
    }

    @Override
    public List<Booking> findAll() {
        return List.copyOf(bookings.values());
    }
}
