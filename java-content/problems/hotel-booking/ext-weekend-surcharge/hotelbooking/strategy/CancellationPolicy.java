package hotelbooking.strategy;

import hotelbooking.model.Booking;
import java.time.LocalDate;

/** Decides how much of a booking's price comes back when it is cancelled on a given day. Leave this file as it is. */
public interface CancellationPolicy {
    long refundCents(Booking booking, LocalDate today);
}
