package dailygrind.payments;

/** Turns a payment result into the line printed on the customer's receipt. */
public class ReceiptPrinter {
    public String line(PaymentResult result) {
        if (result.status().equals("APPROVED")) {
            return "Paid " + result.amountCents() + " cents, receipt " + result.receiptId();
        } else if (result.status().equals("DECLINED")) {
            return "Declined: " + result.reason();
        } else if (result.status().equals("NEEDS_VERIFICATION")) {
            return "Waiting for approval in the banking app";
        }
        return "Pending, reference " + result.reference();
    }
}
