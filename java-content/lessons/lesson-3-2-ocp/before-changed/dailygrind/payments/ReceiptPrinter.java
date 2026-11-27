package dailygrind.payments;

/** Prints the payment line at the bottom of a receipt. It switches on the payment type too. */
public class ReceiptPrinter {
    public String line(long amountCents, PaymentType type) {
        String name = switch (type) {
            case CASH -> "cash";
            case CARD -> "card";
            case MOBILE_WALLET -> "mobile wallet";
        };
        return "paid " + amountCents + " by " + name;
    }
}
