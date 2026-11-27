package dailygrind.bookings;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Booking errors, more cases")
class BookingErrorsHiddenTest {
    private final BookingRepository bookings = new InMemoryBookingRepository();
    private final BookingService service =
            new BookingService(BookingErrorsTest.TABLES, bookings, BookingErrorsTest.FRIDAY_NOON);
    private final BookingDesk desk = new BookingDesk(service);

    @Test
    @DisplayName("a start time that has passed is an InvalidBookingException that names the time")
    void pastTime() {
        LocalDateTime eleven = LocalDateTime.of(2030, 3, 1, 11, 0);

        RuntimeException thrown = assertThrows(RuntimeException.class, () -> service.book("Lee", 2, eleven));

        BookingErrorsTest.assertKind("InvalidBookingException", thrown);
        assertEquals("A booking must start in the future, got 2030-03-01T11:00", thrown.getMessage());
    }

    @Test
    @DisplayName("a party of 0 is rejected with the sizes allowed")
    void emptyParty() {
        RuntimeException thrown = assertThrows(RuntimeException.class, () -> service.book("Lee", 0, BookingErrorsTest.FRIDAY_7PM));

        assertEquals("Party size must be 1 to 8, got 0", thrown.getMessage());
    }

    @Test
    @DisplayName("nothing is saved when a booking fails")
    void nothingSaved() {
        service.book("Sam", 6, BookingErrorsTest.FRIDAY_7PM);

        assertThrows(RuntimeException.class, () -> service.book("Priya", 5, BookingErrorsTest.FRIDAY_7PM));

        assertEquals(1, bookings.findByDate(BookingErrorsTest.FRIDAY_7PM.toLocalDate()).size());
    }

    @Test
    @DisplayName("the desk does not hide bugs: a NullPointerException from storage reaches the caller")
    void bugsAreNotHidden() {
        BookingDesk broken = new BookingDesk(new BookingService(BookingErrorsTest.TABLES, new BrokenRepository(), BookingErrorsTest.FRIDAY_NOON));

        assertThrows(NullPointerException.class, () -> broken.book("Maya", 2, BookingErrorsTest.FRIDAY_7PM));
    }

    @Test
    @DisplayName("the desk names the booking it could not find")
    void deskUnknownBooking() {
        assertEquals("No booking B-9 to cancel", desk.cancel("B-9"));
    }

    @Test
    @DisplayName("a booking that works is still booked")
    void stillBooks() {
        assertEquals("Booked B-1: table 1", desk.book("Maya", 2, BookingErrorsTest.FRIDAY_7PM));
        assertEquals("Cancelled B-1", desk.cancel("B-1"));
    }

    /** Storage with a bug in it: the kind of failure no catch block should turn into a polite message. */
    private static final class BrokenRepository implements BookingRepository {
        @Override
        public String nextId() {
            return "B-1";
        }

        @Override
        public void save(Booking booking) {}

        @Override
        public Optional<Booking> findById(String id) {
            return Optional.empty();
        }

        @Override
        public List<Booking> findByDate(LocalDate date) {
            throw new NullPointerException("a bug in the storage code");
        }

        @Override
        public boolean delete(String id) {
            return false;
        }
    }
}
