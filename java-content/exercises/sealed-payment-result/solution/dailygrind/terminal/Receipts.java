package dailygrind.terminal;

/** Turns a payment result into the line printed on the customer's receipt. */
public final class Receipts {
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
        throw new IllegalStateException("No receipt line for " + result);
    }
}
