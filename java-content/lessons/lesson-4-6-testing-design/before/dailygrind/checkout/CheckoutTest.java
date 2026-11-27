package dailygrind.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Taking payment")
class CheckoutTest {
    @Test
    @DisplayName("a paid order shows the terminal's reference")
    void paid() {
        assertEquals("PAID 450 (T-1001)", new Checkout().pay(450));
    }

    @Test
    @DisplayName("a declined card asks for another card")
    void declined() {
        // The only way to make the real terminal decline is to go over its limit.
        assertEquals("DECLINED: ask for another card", new Checkout().pay(50_001));
    }
}
