package ridesharing.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("DemandSurgePricing, hidden cases")
class DemandSurgePricingHiddenTest {
    private final DemandSurgePricing surge = new DemandSurgePricing();

    @Test
    @DisplayName("demand surge stays at 100 while free drivers outnumber busy ones")
    void normalWhileDriversAreFree() {
        assertEquals(100, surge.surgePercent(1, 0));
        assertEquals(100, surge.surgePercent(5, 4));
    }

    @Test
    @DisplayName("demand surge is 150 once busy drivers match the free ones")
    void highOnceBusyMatchesFree() {
        assertEquals(150, surge.surgePercent(3, 3));
        assertEquals(150, surge.surgePercent(2, 5));
    }

    @Test
    @DisplayName("demand surge doubles at three busy drivers for every free one")
    void peakAtThreeToOne() {
        assertEquals(200, surge.surgePercent(2, 6));
        assertEquals(200, surge.surgePercent(1, 7));
    }

    @Test
    @DisplayName("demand surge refuses a negative driver count")
    void negativeCounts() {
        assertThrows(IllegalArgumentException.class, () -> surge.surgePercent(-1, 0));
        assertThrows(IllegalArgumentException.class, () -> surge.surgePercent(0, -1));
    }
}
