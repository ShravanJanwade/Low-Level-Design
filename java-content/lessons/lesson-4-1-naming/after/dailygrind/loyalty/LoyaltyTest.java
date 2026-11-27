package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Loyalty stamps")
class LoyaltyTest {
    @Test
    @DisplayName("ten stamped drinks earn a free drink")
    void tenDrinksEarnAFreeDrink() {
        LoyaltyCard ana = new LoyaltyCard("Ana");
        ana.stampDrinks(10);
        assertTrue(ana.hasFreeDrink());
        assertEquals(0, ana.stamps());
    }

    @Test
    @DisplayName("the receipt and the kiosk count the stamps still to go")
    void stampsToGo() {
        LoyaltyCard ana = new LoyaltyCard("Ana");
        ana.stampDrinks(3);
        assertEquals("Ana paid 1350 cents. 7 more stamps to a free drink.", new Receipt().footer(ana, 1350));
        assertEquals("Hi Ana, 7 stamps to go", new Kiosk().welcome(ana));
    }

    @Test
    @DisplayName("students pay 10% less")
    void studentDiscount() {
        assertEquals(1215, new Till().ringUpStudentLattes(new LoyaltyCard("Ana"), 3));
    }
}
