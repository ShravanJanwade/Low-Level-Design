package dailygrind.happyhour;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The till")
class TillTest {
    private static final ZoneId LONDON = ZoneId.of("Europe/London");

    @Test
    @DisplayName("a latte is half price at 3:30 pm")
    void halfPriceInHappyHour() {
        assertEquals("15:30 latte 225", tillAt("2026-11-20T15:30:00Z").ring("latte", 450));
    }

    @Test
    @DisplayName("a latte is full price at 6 pm")
    void fullPriceInTheEvening() {
        assertEquals("18:00 latte 450", tillAt("2026-11-20T18:00:00Z").ring("latte", 450));
    }

    @Test
    @DisplayName("bacon rolls are not sold after 11 am")
    void noBreakfastAfterEleven() {
        Till till = tillAt("2026-11-20T11:30:00Z");
        assertThrows(IllegalStateException.class, () -> till.ring("bacon roll", 350));
    }

    private static Till tillAt(String instant) {
        Clock clock = Clock.fixed(Instant.parse(instant), LONDON);
        return new Till(new BreakfastMenu(clock), new HappyHour(clock), new ReceiptPrinter(clock));
    }
}
