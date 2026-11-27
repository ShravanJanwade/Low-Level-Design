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
        CustData ana = new CustData("Ana");
        ana.proc(10);
        assertTrue(ana.chk());
        assertEquals(0, ana.getN());
    }

    @Test
    @DisplayName("the receipt and the kiosk count the stamps still to go")
    void stampsToGo() {
        CustData ana = new CustData("Ana");
        ana.proc(3);
        assertEquals("Ana paid 1350 cents. 7 more stamps to a free drink.", new Receipt().prt(ana, 1350));
        assertEquals("Hi Ana, 7 stamps to go", new Kiosk().scr(ana));
    }

    @Test
    @DisplayName("students pay 10% less")
    void studentDiscount() {
        assertEquals(1215, new Till().ring(new CustData("Ana"), 3, true));
    }
}
