package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("NeedsVerification")
class NeedsVerificationTest {
    private final PaymentResult verify = new NeedsVerification(900, "bank://approve/42");

    @Test
    @DisplayName("prints a receipt line that points to the banking app")
    void receiptLine() {
        assertEquals("Waiting for approval in the banking app", new ReceiptPrinter().line(verify));
    }

    @Test
    @DisplayName("tells the barista to have the customer approve it")
    void nextStep() {
        assertEquals("Ask the customer to approve it in their banking app", verify.nextStep());
    }
}
