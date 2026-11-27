package dailygrind.bookings.repository;

import dailygrind.bookings.Main;
import dailygrind.bookings.model.Booking;
import dailygrind.bookings.service.BookingService;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Keeps bookings in memory, and reaches into layers it should know nothing about. */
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
        if (booking.partySize() > BookingService.MAX_PARTY_SIZE) {
            throw new IllegalArgumentException("Parties of more than eight must call us");
        }
        bookings.put(booking.id(), booking);
        Main.announce("Saved " + booking.id());
    }

    @Override
    public List<Booking> findAll() {
        return List.copyOf(bookings.values());
    }
}
