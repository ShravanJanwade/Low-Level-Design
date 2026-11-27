package dailygrind.bookings;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Cancelling a booking")
class CancellationServiceTest {
    private static final Clock THURSDAY_6PM = Clock.fixed(Instant.parse("2026-11-26T18:00:00Z"), ZoneOffset.UTC);
    private static final LocalDateTime NOW = LocalDateTime.of(2026, 11, 26, 18, 0);

    private final BookingRepository bookings = new InMemoryBookingRepository();
    private final List<String> refunds = new ArrayList<>();
    private final CancellationService service =
            new CancellationService(bookings, (customer, cents) -> refunds.add(customer + " " + cents), (customer, message) -> {}, THURSDAY_6PM);

    @Test
    @DisplayName("three days' notice refunds the whole deposit")
    void fullRefund() {
        bookings.save(new Booking("B-1", "Maya", 6, NOW.plusDays(3), 3000));

        assertEquals(3000, service.cancel("B-1"));
        assertEquals(List.of("Maya 3000"), refunds);
    }

    @Test
    @DisplayName("a day and a half's notice refunds half the deposit")
    void halfRefund() {
        bookings.save(new Booking("B-1", "Maya", 6, NOW.plusHours(36), 3000));

        assertEquals(1500, service.cancel("B-1"));
        assertEquals(List.of("Maya 1500"), refunds);
    }

    @Test
    @DisplayName("two hours' notice refunds nothing")
    void noRefund() {
        bookings.save(new Booking("B-1", "Maya", 6, NOW.plusHours(2), 3000));

        assertEquals(0, service.cancel("B-1"));
        assertEquals(List.of(), refunds);
    }
}
