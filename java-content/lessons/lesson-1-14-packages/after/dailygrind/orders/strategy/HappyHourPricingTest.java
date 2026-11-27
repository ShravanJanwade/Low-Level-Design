package dailygrind.orders.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("HappyHourPricing")
class HappyHourPricingTest {
    @Test
    @DisplayName("takes 20% off")
    void takesTwentyPercentOff() {
        assertEquals(360, new HappyHourPricing().apply(450));
    }
}
