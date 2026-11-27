package hotelbooking.strategy;

import hotelbooking.model.Booking;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

/** Half the price back, rounded down, for a cancellation a week or more before check-in; nothing after that. */
public final class StrictCancellation implements CancellationPolicy {
    private static final long DAYS_NOTICE = 7;

    @Override
    public long refundCents(Booking booking, LocalDate today) {
        long daysBefore = ChronoUnit.DAYS.between(today, booking.stay().checkIn());
        return daysBefore >= DAYS_NOTICE ? booking.priceCents() / 2 : 0;
    }
}
