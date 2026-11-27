package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Payment results")
class PaymentTest {
    private static final PaymentResult APPROVED = new PaymentResult("APPROVED", 450, "R-1001", null, null, null);
    private static final PaymentResult DECLINED = new PaymentResult("DECLINED", 520, null, "card expired", null, null);
    private static final PaymentResult PENDING = new PaymentResult("PENDING", 2_400, null, null, "P-77", null);
    private static final PaymentResult VERIFY =
            new PaymentResult("NEEDS_VERIFICATION", 900, null, null, null, "bank://approve/42");

    @Test
    @DisplayName("the receipt shows the receipt id, the reason or the reference")
    void receiptLines() {
        ReceiptPrinter printer = new ReceiptPrinter();
        assertEquals("Paid 450 cents, receipt R-1001", printer.line(APPROVED));
        assertEquals("Declined: card expired", printer.line(DECLINED));
        assertEquals("Pending, reference P-77", printer.line(PENDING));
    }

    @Test
    @DisplayName("the till tells the barista what to do next")
    void nextSteps() {
        Till till = new Till();
        assertEquals("Start the drink", till.nextStep(APPROVED));
        assertEquals("Ask for another card", till.nextStep(DECLINED));
        assertEquals("Wait for the bank", till.nextStep(PENDING));
    }

    @Test
    @DisplayName("a payment that needs verification sends the customer to their banking app")
    void needsVerification() {
        assertEquals("Waiting for approval in the banking app", new ReceiptPrinter().line(VERIFY));
        assertEquals("Ask the customer to approve it in their banking app", new Till().nextStep(VERIFY));
    }
}
