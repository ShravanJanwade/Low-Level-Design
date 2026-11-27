package dailygrind.payments;

/** Prints the payment line at the bottom of a receipt. It asks the payment method for its name. */
public class ReceiptPrinter {
    public String line(long amountCents, PaymentMethod method) {
        return "paid " + amountCents + " by " + method.name();
    }
}
