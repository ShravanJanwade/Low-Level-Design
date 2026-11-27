package dailygrind.checkout;

/** Takes payment for an order, through a card terminal it creates for itself. */
public class Checkout {
    private final CardTerminal terminal = new CardTerminal();

    public String pay(long totalCents) {
        if (totalCents <= 0) {
            throw new IllegalArgumentException("Nothing to pay: " + totalCents);
        }
        try {
            return "PAID " + totalCents + " (" + terminal.charge(totalCents) + ")";
        } catch (PaymentDeclinedException e) {
            return "DECLINED: ask for another card";
        }
    }
}
