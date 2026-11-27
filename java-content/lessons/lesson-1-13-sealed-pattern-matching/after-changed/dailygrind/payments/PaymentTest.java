package dailygrind.payments;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Payment results")
class PaymentTest {
    private static final PaymentResult APPROVED = new Approved(450, "R-1001");
    private static final PaymentResult DECLINED = new Declined(520, "card expired");
    private static final PaymentResult PENDING = new Pending(2_400, "P-77");

    @Test
    @DisplayName("the receipt shows the receipt id, the reason or the reference")
    void receiptLines() {
        ReceiptPrinter printer = new ReceiptPrinter();
        assertEquals("Paid 450 cents, receipt R-1001", printer.line(APPROVED));
        assertEquals("Declined: card expired", printer.line(DECLINED));
        assertEquals("Pending, reference P-77", printer.line(PENDING));
    }

    @Test
    @DisplayName("each outcome tells the barista what to do next")
    void nextSteps() {
        assertEquals("Start the drink", APPROVED.nextStep());
        assertEquals("Ask for another card", DECLINED.nextStep());
        assertEquals("Wait for the bank", PENDING.nextStep());
    }
}
