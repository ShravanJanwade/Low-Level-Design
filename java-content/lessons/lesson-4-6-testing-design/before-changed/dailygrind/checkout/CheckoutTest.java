package dailygrind.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Taking payment")
class CheckoutTest {
    @Test
    @DisplayName("a paid order shows the provider's reference")
    void paid() {
        assertEquals("PAID 450 (PF-1)", new Checkout().pay(450));
    }

    @Test
    @DisplayName("a declined card asks for another card")
    void declined() {
        // PayFast declines at a different limit, so this test had to change too.
        assertEquals("DECLINED: ask for another card", new Checkout().pay(100_001));
    }
}
