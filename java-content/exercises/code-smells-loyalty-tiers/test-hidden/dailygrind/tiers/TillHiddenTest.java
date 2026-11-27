package dailygrind.tiers;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Loyalty discounts at the till, hidden cases")
class TillHiddenTest {
    private final Till till = new Till();

    @Test
    @DisplayName("49 visits earn no bonus yet")
    void fortyNineVisits() {
        assertEquals(850, till.totalCents(Customer.gold("Ana", 49), 1_000));
    }

    @Test
    @DisplayName("a silver member with 50 visits gets 10% off")
    void silverRegular() {
        assertEquals(900, till.totalCents(Customer.silver("Ben", 50), 1_000));
    }

    @Test
    @DisplayName("discounts round down to whole cents")
    void discountsRoundDown() {
        assertEquals(850, till.totalCents(Customer.gold("Ana", 3), 999));
    }

    @Test
    @DisplayName("a customer without a tier is welcomed however often they visit")
    void regularBadge() {
        assertEquals("Welcome", till.badge(Customer.regular("Cy", 80)));
    }

    @Test
    @DisplayName("an empty order stays free")
    void emptyOrder() {
        assertEquals(0, till.totalCents(Customer.gold("Ana", 60), 0));
    }
}
