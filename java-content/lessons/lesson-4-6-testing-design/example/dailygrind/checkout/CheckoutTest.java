package dailygrind.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Taking payment")
class CheckoutTest {
    private final FakeGateway gateway = new FakeGateway();
    private final Checkout checkout = new Checkout(gateway);

    @Test
    @DisplayName("a paid order charges the total once and shows the reference")
    void paid() {
        String receipt = checkout.pay(450);

        assertEquals("PAID 450 (FAKE-1)", receipt);
        assertEquals(List.of(450L), gateway.charges());
    }

    @Test
    @DisplayName("a declined card asks for another card")
    void declined() {
        gateway.declineNextCharge();

        String receipt = checkout.pay(450);

        assertEquals("DECLINED: ask for another card", receipt);
    }

    @Test
    @DisplayName("an empty order is rejected before the card is touched")
    void emptyOrder() {
        assertThrows(IllegalArgumentException.class, () -> checkout.pay(0));
        assertEquals(List.of(), gateway.charges());
    }
}
