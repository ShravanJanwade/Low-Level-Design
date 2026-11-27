package dailygrind.bookings;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

/** Books and cancels tables. Today it reports its failures three different ways. */
public final class BookingService {
    static final int MAX_PARTY_SIZE = 8;

    private final FloorPlan floorPlan;
    private final BookingRepository bookings;
    private final Clock clock;

    public BookingService(FloorPlan floorPlan, BookingRepository bookings, Clock clock) {
        this.floorPlan = Objects.requireNonNull(floorPlan, "floorPlan");
        this.bookings = Objects.requireNonNull(bookings, "bookings");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Returns the booking, or null when no table is free. Throws when the request is bad. */
    public Booking book(String customer, int partySize, LocalDateTime start) {
        if (customer == null || customer.isBlank() || partySize < 1 || partySize > MAX_PARTY_SIZE
                || start == null || !start.isAfter(LocalDateTime.now(clock))) {
            throw new RuntimeException("Invalid booking");
        }
        Set<Integer> taken =
                bookings.findByDate(start.toLocalDate()).stream().map(Booking::tableNumber).collect(Collectors.toSet());
        Optional<Table> table = floorPlan.bestTableFor(partySize, taken);
        if (table.isEmpty()) {
            return null;
        }
        Booking booking = new Booking(bookings.nextId(), customer, partySize, table.get().number(), start);
        bookings.save(booking);
        return booking;
    }

    public void cancel(String bookingId) {
        if (!bookings.delete(bookingId)) {
            throw new IllegalStateException("cancel failed");
        }
    }
}
