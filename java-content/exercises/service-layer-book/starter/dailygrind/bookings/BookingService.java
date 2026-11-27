package dailygrind.bookings;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Objects;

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
        throw new UnsupportedOperationException(
                "Check the time, find the taken tables, ask the floor plan, price the deposit, save and confirm");
    }
}
