package dailygrind.payments;

/** The printer as a Java 21 pattern switch: no default, and the compiler checks every outcome. */
public final class ReceiptPrinter {
    private static final long LARGE_CENTS = 10_000;

    public String line(PaymentResult result) {
        return switch (result) {
            case Approved(long cents, String receiptId) -> "Paid " + cents + " cents, receipt " + receiptId;
            case Declined declined -> "Declined: " + declined.reason();
            case Pending pending when pending.amountCents() >= LARGE_CENTS ->
                    "Large payment pending, reference " + pending.reference();
            case Pending pending -> "Pending, reference " + pending.reference();
        };
    }
}
