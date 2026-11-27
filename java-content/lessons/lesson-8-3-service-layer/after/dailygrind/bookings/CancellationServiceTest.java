package dailygrind.bookings;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** The service is tested for its cues, in order, with a real in-memory repository and two recording fakes. */
@DisplayName("Cancelling a booking")
class CancellationServiceTest {
    private static final Clock THURSDAY_6PM = Clock.fixed(Instant.parse("2026-11-26T18:00:00Z"), ZoneOffset.UTC);
    private static final LocalDateTime NOW = LocalDateTime.of(2026, 11, 26, 18, 0);

    private final BookingRepository bookings = new InMemoryBookingRepository();
    private final List<String> refunds = new ArrayList<>();
    private final List<String> texts = new ArrayList<>();
    private final CancellationService service = new CancellationService(
            bookings,
            (customer, cents) -> refunds.add(customer + " " + cents),
            (booking, refund) -> texts.add(booking.id() + " " + refund),
            THURSDAY_6PM);

    @Test
    @DisplayName("a cancellation refunds the card, removes the booking and tells the customer")
    void wholeFlow() {
        bookings.save(new Booking("B-1", "Maya", 6, NOW.plusDays(3), 3000));

        long refund = service.cancel("B-1");

        assertEquals(3000, refund);
        assertEquals(List.of("Maya 3000"), refunds);
        assertTrue(bookings.findById("B-1").isEmpty());
        assertEquals(List.of("B-1 3000"), texts);
    }

    @Test
    @DisplayName("with no refund due, the card is left alone but the customer is still told")
    void noRefundDue() {
        bookings.save(new Booking("B-1", "Maya", 6, NOW.plusHours(2), 3000));

        service.cancel("B-1");

        assertEquals(List.of(), refunds);
        assertEquals(List.of("B-1 0"), texts);
    }

    @Test
    @DisplayName("a booking that has started is not deleted, refunded or announced")
    void alreadyStarted() {
        bookings.save(new Booking("B-1", "Maya", 6, NOW.minusHours(1), 3000));

        assertThrows(IllegalStateException.class, () -> service.cancel("B-1"));
        assertTrue(bookings.findById("B-1").isPresent());
        assertEquals(List.of(), refunds);
        assertEquals(List.of(), texts);
    }
}
