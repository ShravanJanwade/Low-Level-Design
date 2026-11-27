package dailygrind.pricing;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("WeekendPricing")
class WeekendPricingTest {
    @Test
    @DisplayName("takes 15% off")
    void takesFifteenPercentOff() {
        assertEquals(425, new WeekendPricing().apply(500));
    }
}
