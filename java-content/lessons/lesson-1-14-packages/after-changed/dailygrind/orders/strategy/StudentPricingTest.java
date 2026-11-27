package dailygrind.orders.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("StudentPricing")
class StudentPricingTest {
    @Test
    @DisplayName("takes one dollar off, never below zero")
    void takesOneDollarOff() {
        assertEquals(350, new StudentPricing().apply(450));
        assertEquals(0, new StudentPricing().apply(50));
    }
}
