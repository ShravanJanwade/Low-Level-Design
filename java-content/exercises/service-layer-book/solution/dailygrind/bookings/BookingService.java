package dailygrind.bookings;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/** Books tables. Each method runs one use case by cueing the objects that own the rules. */
public final class BookingService {
    private final FloorPlan floorPlan;
    private final BookingRepository bookings;
    private final DepositPolicy deposits;
    private final Notifier notifier;
    private final Clock clock;

    public BookingService(
            FloorPlan floorPlan, BookingRepository bookings, DepositPolicy deposits, Notifier notifier, Clock clock) {
        this.floorPlan = Objects.requireNonNull(floorPlan, "floorPlan");
        this.bookings = Objects.requireNonNull(bookings, "bookings");
        this.deposits = Objects.requireNonNull(deposits, "deposits");
        this.notifier = Objects.requireNonNull(notifier, "notifier");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Books the smallest free table that seats the party that evening, and confirms it to the customer. */
    public Booking book(String customer, int partySize, LocalDateTime start) {
        if (!start.isAfter(LocalDateTime.now(clock))) {
            throw new IllegalArgumentException("A booking must start in the future, got " + start);
        }
        Set<Integer> taken =
                bookings.findByDate(start.toLocalDate()).stream().map(Booking::tableNumber).collect(Collectors.toSet());
        Table table = floorPlan.bestTableFor(partySize, taken).orElseThrow(() -> new NoTableFreeException(partySize));
        long depositCents = deposits.depositCents(partySize);

        Booking booking = new Booking(bookings.nextId(), customer, partySize, table.number(), start, depositCents);
        bookings.save(booking);
        notifier.bookingConfirmed(booking);
        return booking;
    }
}
