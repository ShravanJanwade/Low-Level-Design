package dailygrind.bookings;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.LocalDate;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Bookings in the till's database")
class TillBookingRepositoryTest {
    private static final LocalDate FRIDAY = LocalDate.of(2026, 11, 27);

    @Test
    @DisplayName("a saved booking comes back whole from its text row")
    void roundTrip() {
        TillBookingRepository bookings = new TillBookingRepository(new TillDatabase());
        Booking maya = new Booking(bookings.nextId(), "Maya", 2, 1, FRIDAY);

        bookings.save(maya);

        assertEquals(Optional.of(maya), bookings.findById(maya.id()));
    }

    @Test
    @DisplayName("IDs come from the database's sequence, so a deleted ID is never handed out again")
    void idsFromTheSequence() {
        TillBookingRepository bookings = new TillBookingRepository(new TillDatabase());
        String first = bookings.nextId();
        bookings.save(new Booking(first, "Maya", 2, 1, FRIDAY));
        bookings.delete(first);

        assertEquals("B-2", bookings.nextId());
    }
}
