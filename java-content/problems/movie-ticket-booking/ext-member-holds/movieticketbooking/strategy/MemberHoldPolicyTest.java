package movieticketbooking.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import movieticketbooking.ManualClock;
import movieticketbooking.model.Booking;
import movieticketbooking.model.BookingStatus;
import movieticketbooking.model.Movie;
import movieticketbooking.model.Screen;
import movieticketbooking.model.SeatType;
import movieticketbooking.model.Show;
import movieticketbooking.service.BookingService;

@DisplayName("MemberHoldPolicy")
class MemberHoldPolicyTest {
    private static final Instant FIVE_PM = Instant.parse("2026-03-06T17:00:00Z");

    private final ManualClock clock = new ManualClock(FIVE_PM);
    private final BookingService cinema = new BookingService(
            new SeatTypePricing(Map.of(SeatType.REGULAR, 1200L, SeatType.PREMIUM, 1800L)),
            new MemberHoldPolicy(Set.of("alice"), BookingService.HOLD_TIME, Duration.ofMinutes(15)),
            clock);

    MemberHoldPolicyTest() {
        cinema.addShow(new Show(
                "S1", new Movie("Dune: Part Two", 166), Screen.of("Screen 1", 3, 4, 1), LocalDateTime.parse("2026-03-06T18:00")));
    }

    @Test
    @DisplayName("a member's hold lasts fifteen minutes, and everyone else's ten")
    void holdTimes() {
        assertEquals(FIVE_PM.plus(Duration.ofMinutes(15)), cinema.hold("S1", List.of("A1"), "alice").expiresAt());
        assertEquals(FIVE_PM.plus(Duration.ofMinutes(10)), cinema.hold("S1", List.of("A2"), "bob").expiresAt());
    }

    @Test
    @DisplayName("a member can still confirm twelve minutes after holding")
    void memberConfirmsLate() {
        Booking hold = cinema.hold("S1", List.of("A1"), "alice");
        clock.advance(Duration.ofMinutes(12));

        assertFalse(cinema.availableSeats("S1").contains("A1"), "the member's seat is still held");
        assertEquals(BookingStatus.CONFIRMED, cinema.confirm(hold.id()).status());
    }
}
