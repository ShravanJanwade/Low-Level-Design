package dailygrind.bookings;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.time.LocalDateTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** The rules are tested on the booking itself: no service, no repository, no fakes. */
@DisplayName("A booking's rules")
class BookingTest {
    private static final LocalDateTime NOW = LocalDateTime.of(2026, 11, 26, 18, 0);

    @Test
    @DisplayName("three days' notice gets the whole deposit back")
    void fullRefund() {
        assertEquals(3000, startingIn(Duration.ofDays(3)).refundCents(NOW));
    }

    @Test
    @DisplayName("a day and a half's notice gets half the deposit back")
    void halfRefund() {
        assertEquals(1500, startingIn(Duration.ofHours(36)).refundCents(NOW));
    }

    @Test
    @DisplayName("two hours' notice gets nothing back")
    void noRefund() {
        assertEquals(0, startingIn(Duration.ofHours(2)).refundCents(NOW));
    }

    @Test
    @DisplayName("a booking has started once its start time comes")
    void started() {
        assertTrue(startingIn(Duration.ZERO).hasStarted(NOW));
    }

    private static Booking startingIn(Duration notice) {
        return new Booking("B-1", "Maya", 6, NOW.plus(notice), 3000);
    }
}
