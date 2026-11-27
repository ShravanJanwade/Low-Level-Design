package dailygrind.terminal;

/** Turns a payment result into the line printed on the customer's receipt. */
public final class Receipts {
    public String line(PaymentResult result) {
        if (result.status().equals("APPROVED")) {
            return "Paid " + result.amountCents() + " cents, receipt " + result.receiptId();
        } else if (result.status().equals("DECLINED")) {
            return "Declined: " + result.reason();
        }
        return "Pending, reference " + result.reference();
    }
}
