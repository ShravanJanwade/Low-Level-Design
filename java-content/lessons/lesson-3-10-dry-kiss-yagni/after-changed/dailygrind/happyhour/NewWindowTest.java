package dailygrind.happyhour;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.LocalTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Happy hour from 2 to 4 pm")
class NewWindowTest {
    @Test
    @DisplayName("starts at 2 pm sharp")
    void startsAtTwo() {
        assertEquals(360, new Checkout().priceCents(450, LocalTime.of(14, 0)));
    }

    @Test
    @DisplayName("is over at 4 pm")
    void overAtFour() {
        assertEquals(450, new Checkout().priceCents(450, LocalTime.of(16, 0)));
        assertEquals("", new Receipt().savingsLine(450, LocalTime.of(16, 0)));
    }

    @Test
    @DisplayName("the board shows the new end time")
    void boardShowsTheNewEnd() {
        assertEquals("Happy hour: 20% off until 16:00", new MenuBoard().banner(LocalTime.of(15, 0)));
    }
}
