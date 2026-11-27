package dailygrind.bookings;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BookingService.book, more cases")
class BookingServiceHiddenTest {
    private final BookingRepository bookings = new InMemoryBookingRepository();
    private final List<Booking> confirmed = new ArrayList<>();
    private final BookingService service = new BookingService(
            BookingServiceTest.TABLES, bookings, new LargePartyDeposit(), confirmed::add, BookingServiceTest.FRIDAY_NOON);

    @Test
    @DisplayName("a table booked for another evening is free tonight")
    void otherEvening() {
        service.book("Sam", 6, BookingServiceTest.FRIDAY_7PM.plusDays(1));

        assertEquals(3, service.book("Priya", 5, BookingServiceTest.FRIDAY_7PM).tableNumber());
    }

    @Test
    @DisplayName("nothing is saved and nobody is told when no table is free")
    void nothingSavedWhenFull() {
        service.book("Sam", 6, BookingServiceTest.FRIDAY_7PM);

        assertThrows(NoTableFreeException.class, () -> service.book("Priya", 5, BookingServiceTest.FRIDAY_7PM));
        assertEquals(1, bookings.findByDate(BookingServiceTest.FRIDAY_7PM.toLocalDate()).size());
        assertEquals(1, confirmed.size());
    }

    @Test
    @DisplayName("nothing is saved and nobody is told for a time that has passed")
    void nothingSavedForThePast() {
        LocalDateTime thursday = BookingServiceTest.FRIDAY_7PM.minusDays(1);

        assertThrows(IllegalArgumentException.class, () -> service.book("Lee", 2, thursday));
        assertEquals(List.of(), bookings.findByDate(thursday.toLocalDate()));
        assertEquals(List.of(), confirmed);
    }

    @Test
    @DisplayName("the time is read from the injected clock, so a booking for right now is rejected")
    void injectedClock() {
        LocalDateTime now = LocalDateTime.of(2030, 3, 1, 12, 0);

        assertThrows(IllegalArgumentException.class, () -> service.book("Lee", 2, now));
        assertEquals(1, service.book("Lee", 2, now.plusMinutes(30)).tableNumber());
    }

    @Test
    @DisplayName("IDs come from the repository")
    void idsFromRepository() {
        Booking maya = service.book("Maya", 2, BookingServiceTest.FRIDAY_7PM);
        Booking sam = service.book("Sam", 6, BookingServiceTest.FRIDAY_7PM);

        assertEquals(List.of("B-1", "B-2"), List.of(maya.id(), sam.id()));
    }

    @Test
    @DisplayName("a party larger than every table is turned away with NoTableFreeException")
    void tooLarge() {
        assertThrows(NoTableFreeException.class, () -> service.book("Office party", 9, BookingServiceTest.FRIDAY_7PM));
    }
}
