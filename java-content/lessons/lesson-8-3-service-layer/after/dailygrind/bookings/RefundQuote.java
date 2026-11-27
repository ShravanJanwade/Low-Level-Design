package dailygrind.bookings;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Objects;

/** The website's "cancel now and get this back" line, worked out by the same rule a cancellation uses. */
public final class RefundQuote {
    private final BookingRepository bookings;
    private final Clock clock;

    public RefundQuote(BookingRepository bookings, Clock clock) {
        this.bookings = Objects.requireNonNull(bookings, "bookings");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    public long quoteCents(String bookingId) {
        Booking booking = bookings.findById(bookingId).orElseThrow(() -> new BookingNotFoundException(bookingId));
        return booking.refundCents(LocalDateTime.now(clock));
    }
}
