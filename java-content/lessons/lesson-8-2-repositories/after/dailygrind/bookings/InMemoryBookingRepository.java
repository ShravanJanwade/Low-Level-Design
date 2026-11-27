package dailygrind.bookings;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/** Keeps bookings in a map in memory. Safe to share between tills on different threads. */
public final class InMemoryBookingRepository implements BookingRepository {
    private final Map<String, Booking> bookings = new ConcurrentHashMap<>();
    private final AtomicLong lastId = new AtomicLong();

    @Override
    public String nextId() {
        return "B-" + lastId.incrementAndGet();
    }

    @Override
    public void save(Booking booking) {
        Objects.requireNonNull(booking, "booking");
        bookings.put(booking.id(), booking);
    }

    @Override
    public Optional<Booking> findById(String id) {
        return Optional.ofNullable(bookings.get(id));
    }

    @Override
    public List<Booking> findByDate(LocalDate date) {
        return bookings.values().stream()
                .filter(booking -> booking.date().equals(date))
                .sorted(Comparator.comparingInt(Booking::tableNumber))
                .toList();
    }

    @Override
    public boolean delete(String id) {
        return bookings.remove(id) != null;
    }
}
