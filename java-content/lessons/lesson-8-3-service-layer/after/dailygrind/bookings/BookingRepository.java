package dailygrind.bookings;

import java.util.Optional;

/** Stores and finds bookings. */
public interface BookingRepository {
    void save(Booking booking);

    Optional<Booking> findById(String id);

    boolean delete(String id);
}
