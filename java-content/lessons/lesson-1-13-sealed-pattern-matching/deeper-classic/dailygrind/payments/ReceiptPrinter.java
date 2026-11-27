package dailygrind.payments;

/** instanceof, then a cast: how Java 8 to 15 took a result apart. */
public final class ReceiptPrinter {
    public String line(PaymentResult result) {
        if (result instanceof PaymentResult.Approved) {
            PaymentResult.Approved approved = (PaymentResult.Approved) result;
            return "Paid " + approved.amountCents() + " cents, receipt " + approved.receiptId();
        }
        if (result instanceof PaymentResult.Declined) {
            PaymentResult.Declined declined = (PaymentResult.Declined) result;
            return "Declined: " + declined.reason();
        }
        throw new IllegalStateException("No receipt line for " + result);
    }
}
