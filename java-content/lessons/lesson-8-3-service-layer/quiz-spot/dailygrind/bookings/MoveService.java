package dailygrind.bookings;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Objects;

/** Moves a booking to another time. Some of these lines are not the service's to write. */
public final class MoveService {
    private final BookingRepository bookings;
    private final Clock clock;

    public MoveService(BookingRepository bookings, Clock clock) {
        this.bookings = Objects.requireNonNull(bookings, "bookings");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    public Booking move(String bookingId, LocalDateTime newStart) {
        Booking booking = bookings.findById(bookingId).orElseThrow(() -> new BookingNotFoundException(bookingId));
        if (Duration.between(LocalDateTime.now(clock), booking.start()).toHours() < 24) {
            throw new IllegalStateException("Too late to move " + bookingId);
        }
        if (newStart.getHour() < 12 || newStart.getHour() > 21) {
            throw new IllegalArgumentException("We seat parties from 12:00 to 21:00");
        }
        long depositCents = booking.depositCents();
        if (newStart.getDayOfWeek() == DayOfWeek.SATURDAY) {
            depositCents += 1000;
        }
        Booking moved = new Booking(booking.id(), booking.customer(), booking.partySize(), newStart, depositCents);
        bookings.save(moved);
        return moved;
    }
}
