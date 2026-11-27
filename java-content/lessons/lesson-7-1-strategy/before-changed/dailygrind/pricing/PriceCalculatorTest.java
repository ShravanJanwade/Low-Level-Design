package dailygrind.pricing;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("PriceCalculator")
class PriceCalculatorTest {
    private final PriceCalculator calculator = new PriceCalculator();

    @Test
    @DisplayName("happy hour takes 20% off")
    void happyHour() {
        assertEquals(400, calculator.totalCents(500, "HAPPY_HOUR"));
    }

    @Test
    @DisplayName("students get one dollar off")
    void student() {
        assertEquals(400, calculator.totalCents(500, "STUDENT"));
    }

    @Test
    @DisplayName("weekends take 15% off")
    void weekend() {
        assertEquals(425, calculator.totalCents(500, "WEEKEND"));
    }

    @Test
    @DisplayName("an unknown promotion charges the full price")
    void unknownPromotion() {
        assertEquals(500, calculator.totalCents(500, "NONE"));
    }
}
