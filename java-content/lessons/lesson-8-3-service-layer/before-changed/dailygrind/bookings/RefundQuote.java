package dailygrind.bookings;

import java.time.Clock;
import java.time.Duration;
import java.time.LocalDateTime;

/** The website's "cancel now and get this back" line. It works the refund out for itself. */
public class RefundQuote {
    private final BookingRepository bookings;
    private final Clock clock;

    public RefundQuote(BookingRepository bookings, Clock clock) {
        this.bookings = bookings;
        this.clock = clock;
    }

    public long quoteCents(String bookingId) {
        Booking booking = bookings.findById(bookingId).orElseThrow(() -> new BookingNotFoundException(bookingId));
        long hoursOfNotice = Duration.between(LocalDateTime.now(clock), booking.start()).toHours();
        if (hoursOfNotice >= 48) {
            return booking.depositCents();
        }
        return hoursOfNotice >= 24 ? booking.depositCents() / 2 : 0;
    }
}
