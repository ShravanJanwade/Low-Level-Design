package dailygrind.bookings;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Bookings")
class BookingServiceTest {
    private static final LocalDate FRIDAY = LocalDate.of(2026, 11, 27);

    @Test
    @DisplayName("a table cannot be booked twice for the same evening")
    void tableTaken() {
        BookingService service = new BookingService(new InMemoryBookingRepository());
        service.book("Maya", 2, 1, FRIDAY);

        assertThrows(IllegalStateException.class, () -> service.book("Sam", 2, 1, FRIDAY));
    }

    @Test
    @DisplayName("the evening report lists the bookings by table")
    void reportByTable() {
        BookingRepository bookings = new InMemoryBookingRepository();
        BookingService service = new BookingService(bookings);
        service.book("Sam", 4, 2, FRIDAY);
        service.book("Maya", 2, 1, FRIDAY);

        List<String> lines = new EveningReport(bookings).linesFor(FRIDAY);

        assertEquals(List.of("table 1: B-2 Maya", "table 2: B-1 Sam"), lines);
    }
}
