package dailygrind.bookings;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The website's refund quote")
class RefundQuoteTest {
    private static final Clock THURSDAY_6PM = Clock.fixed(Instant.parse("2026-11-26T18:00:00Z"), ZoneOffset.UTC);
    private static final LocalDateTime NOW = LocalDateTime.of(2026, 11, 26, 18, 0);

    private final BookingRepository bookings = new InMemoryBookingRepository();
    private final RefundQuote quotes = new RefundQuote(bookings, THURSDAY_6PM);

    @Test
    @DisplayName("three days' notice quotes the whole deposit")
    void fullQuote() {
        bookings.save(new Booking("B-1", "Maya", 6, NOW.plusDays(3), 3000));

        assertEquals(3000, quotes.quoteCents("B-1"));
    }

    @Test
    @DisplayName("a day and a half's notice quotes half the deposit")
    void halfQuote() {
        bookings.save(new Booking("B-1", "Maya", 6, NOW.plusHours(36), 3000));

        assertEquals(1500, quotes.quoteCents("B-1"));
    }

    @Test
    @DisplayName("two hours' notice quotes nothing")
    void noQuote() {
        bookings.save(new Booking("B-1", "Maya", 6, NOW.plusHours(2), 3000));

        assertEquals(0, quotes.quoteCents("B-1"));
    }
}
