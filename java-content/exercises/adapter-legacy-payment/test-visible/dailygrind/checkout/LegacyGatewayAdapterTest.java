package dailygrind.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LegacyGatewayAdapter")
class LegacyGatewayAdapterTest {
    private final LegacyPaymentGateway gateway = new LegacyPaymentGateway();
    private final PaymentProcessor processor = new LegacyGatewayAdapter(gateway);

    @Test
    @DisplayName("an approved payment becomes a receipt with the gateway's reference and the amount")
    void approved() {
        PaymentReceipt receipt = processor.charge("tok_visa", 450);

        assertEquals(new PaymentReceipt("LGW-1", 450), receipt);
    }

    @Test
    @DisplayName("sends the gateway US dollars with two decimals, then the card token")
    void translatesTheCall() {
        processor.charge("tok_visa", 450);

        assertEquals(List.of("USD 4.50 tok_visa"), gateway.journal());
    }

    @Test
    @DisplayName("a declined card throws PaymentDeclinedException")
    void declined() {
        assertThrows(PaymentDeclinedException.class, () -> processor.charge("tok_declined", 450));
    }

    @Test
    @DisplayName("an expired card is declined, and the reason says the card expired")
    void expired() {
        PaymentDeclinedException e =
                assertThrows(
                        PaymentDeclinedException.class, () -> processor.charge("tok_expired", 450));

        assertTrue(e.getMessage().contains("expired"), "the reason should mention the expired card");
    }

    @Test
    @DisplayName("Checkout takes payment through the adapter without any change to Checkout")
    void checkoutUnchanged() {
        Checkout checkout = new Checkout(processor);

        assertEquals("Paid 450 cents, reference LGW-1", checkout.pay("tok_visa", 450));
    }
}
