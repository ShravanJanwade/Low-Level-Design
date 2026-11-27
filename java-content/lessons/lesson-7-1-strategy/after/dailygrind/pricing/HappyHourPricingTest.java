package dailygrind.pricing;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("HappyHourPricing")
class HappyHourPricingTest {
    @Test
    @DisplayName("takes 20% off")
    void takesTwentyPercentOff() {
        assertEquals(400, new HappyHourPricing().apply(500));
    }
}
