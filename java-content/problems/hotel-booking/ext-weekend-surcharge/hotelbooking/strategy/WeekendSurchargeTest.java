package hotelbooking.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import hotelbooking.model.RoomType;
import hotelbooking.model.Stay;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("WeekendSurcharge")
class WeekendSurchargeTest {
    private static final PricingPolicy RATES =
            new NightlyRates(Map.of(RoomType.SINGLE, 8_000L, RoomType.DOUBLE, 12_000L, RoomType.SUITE, 25_000L));

    @Test
    @DisplayName("Friday and Saturday nights cost 25% more, and a Thursday night costs the usual rate")
    void weekendNights() {
        PricingPolicy pricing = new WeekendSurcharge(RATES, 25);

        assertEquals(8_000 + 10_000 + 10_000, pricing.priceCents(RoomType.SINGLE, Stay.of("2026-12-24", "2026-12-27")));
    }

    @Test
    @DisplayName("a stay from Sunday to Friday has no weekend night, so it costs what the wrapped policy says")
    void weekdaysOnly() {
        PricingPolicy pricing = new WeekendSurcharge(RATES, 25);

        assertEquals(RATES.priceCents(RoomType.DOUBLE, Stay.of("2026-12-27", "2027-01-01")),
                pricing.priceCents(RoomType.DOUBLE, Stay.of("2026-12-27", "2027-01-01")));
    }

    @Test
    @DisplayName("a negative surcharge is rejected")
    void negativeSurcharge() {
        assertThrows(IllegalArgumentException.class, () -> new WeekendSurcharge(RATES, -5));
    }
}
