package dailygrind.bookings.service;

import dailygrind.bookings.model.Booking;
import dailygrind.bookings.repository.BookingRepository;
import java.util.Objects;

/** Books tables through the repository it is given. */
public final class BookingService {
    public static final int MAX_PARTY_SIZE = 8;

    private final BookingRepository bookings;

    public BookingService(BookingRepository bookings) {
        this.bookings = Objects.requireNonNull(bookings, "bookings");
    }

    public Booking book(String customer, int partySize, int tableNumber) {
        Booking booking = new Booking(bookings.nextId(), customer, partySize, tableNumber, 0);
        bookings.save(booking);
        return booking;
    }
}
