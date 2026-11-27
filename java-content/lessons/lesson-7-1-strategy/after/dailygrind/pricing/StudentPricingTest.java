package dailygrind.pricing;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("StudentPricing")
class StudentPricingTest {
    @Test
    @DisplayName("takes one dollar off")
    void takesOneDollarOff() {
        assertEquals(400, new StudentPricing().apply(500));
    }

    @Test
    @DisplayName("never goes below zero")
    void neverBelowZero() {
        assertEquals(0, new StudentPricing().apply(50));
    }
}
