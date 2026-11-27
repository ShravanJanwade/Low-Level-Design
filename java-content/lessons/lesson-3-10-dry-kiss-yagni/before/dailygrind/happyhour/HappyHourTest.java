package dailygrind.happyhour;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalTime;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Happy hour")
class HappyHourTest {
    private static final LocalTime HALF_PAST_THREE = LocalTime.of(15, 30);
    private static final LocalTime NINE_AM = LocalTime.of(9, 0);

    @Test
    @DisplayName("takes 20% off at 3:30 pm")
    void discountInTheAfternoon() {
        assertEquals(360, new Checkout().priceCents(450, HALF_PAST_THREE));
    }

    @Test
    @DisplayName("charges full price in the morning")
    void fullPriceInTheMorning() {
        assertEquals(450, new Checkout().priceCents(450, NINE_AM));
    }

    @Test
    @DisplayName("the menu board announces it")
    void bannerAnnouncesIt() {
        assertTrue(new MenuBoard().banner(HALF_PAST_THREE).startsWith("Happy hour"));
    }

    @Test
    @DisplayName("the receipt shows the saving")
    void receiptShowsTheSaving() {
        assertEquals("Happy hour saved you 90 cents", new Receipt().savingsLine(450, HALF_PAST_THREE));
    }
}
