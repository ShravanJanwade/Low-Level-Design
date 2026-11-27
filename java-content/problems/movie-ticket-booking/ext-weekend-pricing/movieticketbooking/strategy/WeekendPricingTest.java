package movieticketbooking.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import movieticketbooking.ManualClock;
import movieticketbooking.model.Movie;
import movieticketbooking.model.Screen;
import movieticketbooking.model.SeatType;
import movieticketbooking.model.Show;
import movieticketbooking.service.BookingService;

@DisplayName("WeekendPricing")
class WeekendPricingTest {
    private static final Movie DUNE = new Movie("Dune: Part Two", 166);
    private static final Screen ONE = Screen.of("Screen 1", 3, 4, 1);

    private final BookingService cinema = new BookingService(
            new WeekendPricing(new SeatTypePricing(Map.of(SeatType.REGULAR, 1200L, SeatType.PREMIUM, 1800L)), 25),
            new ManualClock(Instant.parse("2026-03-06T17:00:00Z")));

    WeekendPricingTest() {
        cinema.addShow(new Show("FRI", DUNE, ONE, LocalDateTime.parse("2026-03-06T18:00")));
        cinema.addShow(new Show("SAT", DUNE, ONE, LocalDateTime.parse("2026-03-07T18:00")));
    }

    @Test
    @DisplayName("a Saturday show costs a quarter more")
    void saturdaySurcharge() {
        assertEquals(1500, cinema.book("SAT", List.of("A1"), "alice").priceCents());
    }

    @Test
    @DisplayName("a Friday show keeps the weekday price")
    void fridayPrice() {
        assertEquals(1200, cinema.book("FRI", List.of("A1"), "alice").priceCents());
    }

    @Test
    @DisplayName("a negative surcharge is refused")
    void negativeSurcharge() {
        assertThrows(IllegalArgumentException.class, () -> new WeekendPricing((show, seats) -> 0, -5));
    }
}
