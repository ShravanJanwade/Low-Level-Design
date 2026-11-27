package dailygrind.bookings;

import java.time.Clock;
import java.time.Duration;
import java.time.LocalDateTime;

/** Cancels bookings. It finds the booking, decides the refund, pays it and words the text, all in one method. */
public class CancellationService {
    private final BookingRepository bookings;
    private final Payments payments;
    private final Notifier notifier;
    private final Clock clock;

    public CancellationService(BookingRepository bookings, Payments payments, Notifier notifier, Clock clock) {
        this.bookings = bookings;
        this.payments = payments;
        this.notifier = notifier;
        this.clock = clock;
    }

    public long cancel(String bookingId) {
        Booking booking = bookings.findById(bookingId).orElseThrow(() -> new BookingNotFoundException(bookingId));
        LocalDateTime now = LocalDateTime.now(clock);
        if (!now.isBefore(booking.start())) {
            throw new IllegalStateException("Booking " + bookingId + " has already started");
        }
        long hoursOfNotice = Duration.between(now, booking.start()).toHours();
        long refundCents = 0;
        if (hoursOfNotice >= 48) {
            refundCents = booking.depositCents();
        } else if (hoursOfNotice >= 24) {
            refundCents = booking.depositCents() / 2;
        }
        bookings.delete(bookingId);
        if (refundCents > 0) {
            payments.refund(booking.customer(), refundCents);
        }
        String amount = refundCents / 100 + "." + String.format("%02d", refundCents % 100);
        notifier.send(booking.customer(), booking.id() + " is cancelled, " + amount + " back");
        return refundCents;
    }
}
