package dailygrind.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The PayFast gateway")
class PayFastGatewayTest {
    @Test
    @DisplayName("a charge returns a PayFast reference")
    void charge() {
        assertEquals("PF-1", new PayFastGateway().charge(450));
    }

    @Test
    @DisplayName("a PayFast decline becomes a PaymentDeclinedException")
    void decline() {
        assertThrows(PaymentDeclinedException.class, () -> new PayFastGateway().charge(100_001));
    }
}
