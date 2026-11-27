package dailygrind.bookings;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/** Books and cancels tables. Every failure is a BookingException that says exactly what went wrong. */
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

    public Booking book(String customer, int partySize, LocalDateTime start) {
        validate(customer, partySize, start);
        Set<Integer> taken =
                bookings.findByDate(start.toLocalDate()).stream().map(Booking::tableNumber).collect(Collectors.toSet());
        Table table = floorPlan.bestTableFor(partySize, taken)
                .orElseThrow(() -> new FullyBookedException(partySize, start.toLocalDate()));
        Booking booking = new Booking(bookings.nextId(), customer, partySize, table.number(), start);
        bookings.save(booking);
        return booking;
    }

    public void cancel(String bookingId) {
        if (!bookings.delete(bookingId)) {
            throw new BookingNotFoundException(bookingId);
        }
    }

    /** Checks the request alone, before anything is looked up. */
    private void validate(String customer, int partySize, LocalDateTime start) {
        if (customer == null || customer.isBlank()) {
            throw new InvalidBookingException("A booking needs a customer name");
        }
        if (partySize < 1 || partySize > MAX_PARTY_SIZE) {
            throw new InvalidBookingException("Party size must be 1 to " + MAX_PARTY_SIZE + ", got " + partySize);
        }
        if (start == null || !start.isAfter(LocalDateTime.now(clock))) {
            throw new InvalidBookingException("A booking must start in the future, got " + start);
        }
    }
}
