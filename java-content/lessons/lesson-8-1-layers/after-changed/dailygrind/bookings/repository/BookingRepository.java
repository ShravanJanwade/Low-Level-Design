package dailygrind.bookings.repository;

import dailygrind.bookings.model.Booking;
import java.util.List;

/** Stores bookings and finds them again. Callers never see how they are kept. */
public interface BookingRepository {
    String nextId();

    void save(Booking booking);

    List<Booking> findAll();
}
