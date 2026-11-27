package dailygrind.bookings;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Objects;

/** Cancels a booking by cueing, in order, the repository, the booking, the payments and the notifier. */
public final class CancellationService {
    private final BookingRepository bookings;
    private final Payments payments;
    private final Notifier notifier;
    private final Clock clock;

    public CancellationService(BookingRepository bookings, Payments payments, Notifier notifier, Clock clock) {
        this.bookings = Objects.requireNonNull(bookings, "bookings");
        this.payments = Objects.requireNonNull(payments, "payments");
        this.notifier = Objects.requireNonNull(notifier, "notifier");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    public long cancel(String bookingId) {
        Booking booking = bookings.findById(bookingId).orElseThrow(() -> new BookingNotFoundException(bookingId));
        LocalDateTime now = LocalDateTime.now(clock);
        if (booking.hasStarted(now)) {
            throw new IllegalStateException("Booking " + bookingId + " has already started");
        }
        long refundCents = booking.refundCents(now);

        if (!bookings.delete(bookingId)) {
            throw new BookingNotFoundException(bookingId);
        }
        if (refundCents > 0) {
            payments.refund(booking.customer(), refundCents);
        }
        notifier.bookingCancelled(booking, refundCents);
        return refundCents;
    }
}
