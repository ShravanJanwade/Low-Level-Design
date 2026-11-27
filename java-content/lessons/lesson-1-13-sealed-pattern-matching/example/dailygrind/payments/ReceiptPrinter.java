package dailygrind.payments;

/** Turns a payment result into the line printed on the customer's receipt. */
public final class ReceiptPrinter {
    private static final long CENTS_PER_DOLLAR = 100;

    public String line(PaymentResult result) {
        if (result instanceof Approved approved) {
            return "Paid " + dollars(approved.amountCents()) + ", receipt " + approved.receiptId();
        }
        if (result instanceof Declined declined) {
            return "Declined " + dollars(declined.amountCents()) + ": " + declined.reason().description();
        }
        if (result instanceof Pending pending) {
            return "Pending " + dollars(pending.amountCents()) + ", reference " + pending.reference();
        }
        throw new IllegalStateException("No receipt line for " + result);
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / CENTS_PER_DOLLAR, cents % CENTS_PER_DOLLAR);
    }
}
