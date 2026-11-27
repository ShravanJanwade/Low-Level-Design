package dailygrind.tiers;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Loyalty discounts at the till")
class TillTest {
    private final Till till = new Till();

    @Test
    @DisplayName("a gold member gets 15% off")
    void goldMember() {
        assertEquals(850, till.totalCents(Customer.gold("Ana", 3), 1_000));
    }

    @Test
    @DisplayName("a silver member gets 5% off")
    void silverMember() {
        assertEquals(950, till.totalCents(Customer.silver("Ben", 3), 1_000));
    }

    @Test
    @DisplayName("a customer without a tier pays full price")
    void regularCustomer() {
        assertEquals(1_000, till.totalCents(Customer.regular("Cy", 3), 1_000));
    }

    @Test
    @DisplayName("fifty visits add 5% to any tier")
    void fiftyVisitsAddFivePercent() {
        assertEquals(800, till.totalCents(Customer.gold("Ana", 50), 1_000));
        assertEquals(950, till.totalCents(Customer.regular("Cy", 60), 1_000));
    }

    @Test
    @DisplayName("the badge names the tier")
    void badgeNamesTheTier() {
        assertEquals("Gold member", till.badge(Customer.gold("Ana", 3)));
        assertEquals("Silver member", till.badge(Customer.silver("Ben", 3)));
        assertEquals("Welcome", till.badge(Customer.regular("Cy", 3)));
    }
}
