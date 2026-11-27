package hotelbooking.strategy;

import hotelbooking.model.Booking;
import java.time.LocalDate;

/** Half the price back, rounded down, for a cancellation a week or more before check-in; nothing after that. */
public final class StrictCancellation implements CancellationPolicy {

    @Override
    public long refundCents(Booking booking, LocalDate today) {
        throw new UnsupportedOperationException("Part 2: half the price at least seven days ahead, else nothing");
    }
}
