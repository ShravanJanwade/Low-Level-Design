package dailygrind.bookings;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/** Stores and finds bookings. */
public interface BookingRepository {
    /** A new ID on every call, never one handed out before. */
    String nextId();

    void save(Booking booking);

    Optional<Booking> findById(String id);

    /** Every booking that starts on this date. */
    List<Booking> findByDate(LocalDate date);
}
