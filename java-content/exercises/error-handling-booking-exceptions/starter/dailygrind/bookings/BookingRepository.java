package dailygrind.bookings;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/** Stores and finds bookings. */
public interface BookingRepository {
    String nextId();

    void save(Booking booking);

    Optional<Booking> findById(String id);

    /** Every booking that starts on this date. */
    List<Booking> findByDate(LocalDate date);

    /** Removes the booking; false when there was none with that ID. */
    boolean delete(String id);
}
