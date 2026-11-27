package dailygrind.checkout;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LegacyGatewayAdapter, hidden cases")
class LegacyGatewayAdapterHiddenTest {
    private final LegacyPaymentGateway gateway = new LegacyPaymentGateway();
    private final PaymentProcessor processor = new LegacyGatewayAdapter(gateway);

    @Test
    @DisplayName("sends 5 cents as 0.05")
    void fiveCents() {
        processor.charge("tok_visa", 5);

        assertEquals(List.of("USD 0.05 tok_visa"), gateway.journal());
    }

    @Test
    @DisplayName("sends 1999 cents as 19.99 and 100000 cents as 1000.00")
    void largerAmounts() {
        processor.charge("tok_visa", 1999);
        processor.charge("tok_amex", 100_000);

        assertEquals(List.of("USD 19.99 tok_visa", "USD 1000.00 tok_amex"), gateway.journal());
    }

    @Test
    @DisplayName("rejects a zero or negative amount without calling the gateway")
    void rejectsBadAmounts() {
        assertThrows(IllegalArgumentException.class, () -> processor.charge("tok_visa", 0));
        assertThrows(IllegalArgumentException.class, () -> processor.charge("tok_visa", -450));

        assertEquals(List.of(), gateway.journal());
    }

    @Test
    @DisplayName("each approved payment gets the gateway's own reference")
    void references() {
        PaymentReceipt first = processor.charge("tok_visa", 450);
        PaymentReceipt second = processor.charge("tok_visa", 325);

        assertEquals("LGW-1", first.reference());
        assertEquals("LGW-2", second.reference());
    }

    @Test
    @DisplayName("a provider error is reported as IllegalStateException, never taken for an approval")
    void providerError() {
        assertThrows(IllegalStateException.class, () -> processor.charge("tok_outage", 450));
    }
}
