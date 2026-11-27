package carrental.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import carrental.model.CarClass;
import carrental.model.RentalPeriod;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LongRentalDiscount")
class LongRentalDiscountTest {
    private static final PricingStrategy RATES =
            new DailyRates(Map.of(CarClass.ECONOMY, 4_000L, CarClass.COMPACT, 5_500L, CarClass.SUV, 9_000L));
    private final PricingStrategy pricing = new LongRentalDiscount(RATES, 7, 10);

    @Test
    @DisplayName("a rental of a week or more costs 10% less")
    void weekLong() {
        assertEquals(25_200, pricing.priceCents(CarClass.ECONOMY, RentalPeriod.of("2026-03-02", "2026-03-09")));
    }

    @Test
    @DisplayName("a shorter rental costs what the wrapped strategy says")
    void shortRental() {
        assertEquals(24_000, pricing.priceCents(CarClass.ECONOMY, RentalPeriod.of("2026-03-02", "2026-03-08")));
    }

    @Test
    @DisplayName("a discount above 100% is rejected")
    void tooMuchOff() {
        assertThrows(IllegalArgumentException.class, () -> new LongRentalDiscount(RATES, 7, 120));
    }
}
