package dailygrind.bookings;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/** Stores and finds bookings, like a collection. How it keeps them is its own business. */
public interface BookingRepository {
    /** A new ID on every call, never one handed out before. */
    String nextId();

    /** Adds the booking, or replaces the one with the same ID. */
    void save(Booking booking);

    Optional<Booking> findById(String id);

    /** One evening's bookings, ordered by table. */
    List<Booking> findByDate(LocalDate date);

    /** Removes the booking; false when there was none with that ID. */
    boolean delete(String id);
}
