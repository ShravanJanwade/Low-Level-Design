package dailygrind.giftcards;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Till")
class TillTest {
    private final PaymentDesk desk = new PaymentDesk();
    private final Till till = new Till(desk);

    TillTest() {
        desk.issue("family-card", 500);
    }

    @Test
    @DisplayName("a payment the card covers goes through and counts toward the takings")
    void paid() {
        assertTrue(till.charge("family-card", 450));
        assertEquals(50, desk.balanceOf("family-card"));
        assertEquals(450, desk.takingsCents());
    }

    @Test
    @DisplayName("a payment bigger than the balance is declined and changes nothing")
    void declined() {
        till.charge("family-card", 450);

        assertFalse(till.charge("family-card", 450));
        assertEquals(50, desk.balanceOf("family-card"));
        assertEquals(450, desk.takingsCents());
    }
}
