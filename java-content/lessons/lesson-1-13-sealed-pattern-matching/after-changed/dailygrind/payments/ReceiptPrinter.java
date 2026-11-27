package dailygrind.payments;

/** Turns a payment result into the line printed on the customer's receipt. */
public final class ReceiptPrinter {
    public String line(PaymentResult result) {
        if (result instanceof Approved approved) {
            return "Paid " + approved.amountCents() + " cents, receipt " + approved.receiptId();
        }
        if (result instanceof Declined declined) {
            return "Declined: " + declined.reason();
        }
        if (result instanceof Pending pending) {
            return "Pending, reference " + pending.reference();
        }
        if (result instanceof NeedsVerification) {
            return "Waiting for approval in the banking app";
        }
        throw new IllegalStateException("No receipt line for " + result);
    }
}
