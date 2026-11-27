package hotelbooking.strategy;

import hotelbooking.model.Booking;
import java.time.LocalDate;

/** A full refund for a cancellation before the check-in day, and nothing from the check-in day on. */
public final class FlexibleCancellation implements CancellationPolicy {

    @Override
    public long refundCents(Booking booking, LocalDate today) {
        return today.isBefore(booking.stay().checkIn()) ? booking.priceCents() : 0;
    }
}
