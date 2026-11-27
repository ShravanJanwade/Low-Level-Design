package dailygrind.bookings;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BookingService.book")
class BookingServiceTest {
    static final Clock FRIDAY_NOON = Clock.fixed(Instant.parse("2030-03-01T12:00:00Z"), ZoneOffset.UTC);
    static final LocalDateTime FRIDAY_7PM = LocalDateTime.of(2030, 3, 1, 19, 0);
    static final FloorPlan TABLES = new FloorPlan(List.of(new Table(1, 2), new Table(2, 4), new Table(3, 6)));

    private final BookingRepository bookings = new InMemoryBookingRepository();
    private final List<Booking> confirmed = new ArrayList<>();
    private final BookingService service =
            new BookingService(TABLES, bookings, new LargePartyDeposit(), confirmed::add, FRIDAY_NOON);

    @Test
    @DisplayName("a party gets the smallest free table that seats them")
    void smallestTableThatFits() {
        Booking booking = service.book("Maya", 3, FRIDAY_7PM);

        assertEquals(2, booking.tableNumber());
    }

    @Test
    @DisplayName("the booking is saved, so it can be found by its ID")
    void saved() {
        Booking booking = service.book("Maya", 3, FRIDAY_7PM);

        assertEquals(Optional.of(booking), bookings.findById(booking.id()));
    }

    @Test
    @DisplayName("the deposit comes from the deposit policy")
    void depositFromPolicy() {
        BookingService flatFee = new BookingService(TABLES, bookings, partySize -> 1234, confirmed::add, FRIDAY_NOON);

        assertEquals(1234, flatFee.book("Maya", 3, FRIDAY_7PM).depositCents());
    }

    @Test
    @DisplayName("the customer is told about the new booking, once")
    void confirmedOnce() {
        Booking booking = service.book("Maya", 3, FRIDAY_7PM);

        assertEquals(List.of(booking), confirmed);
    }

    @Test
    @DisplayName("when every table that fits is taken, book throws NoTableFreeException")
    void noTableFree() {
        service.book("Sam", 6, FRIDAY_7PM);

        assertThrows(NoTableFreeException.class, () -> service.book("Priya", 5, FRIDAY_7PM));
    }

    @Test
    @DisplayName("a start time that has already passed is rejected with IllegalArgumentException")
    void pastTime() {
        assertThrows(IllegalArgumentException.class, () -> service.book("Lee", 2, LocalDateTime.of(2030, 3, 1, 11, 0)));
    }
}
