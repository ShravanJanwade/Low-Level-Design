package dailygrind.checkout;

/** The card terminal by the till. In the café, every charge takes real money from a real card. */
public class CardTerminal {
    private static final long LIMIT_CENTS = 50_000;
    private int nextReference = 1001;

    public String charge(long cents) {
        System.out.println("  terminal: charging " + cents + " cents to the card");
        if (cents > LIMIT_CENTS) {
            throw new PaymentDeclinedException("Over the terminal limit");
        }
        return "T-" + nextReference++;
    }

    public void refund(String reference, long cents) {
        if (!reference.startsWith("T-")) {
            throw new IllegalArgumentException("Not a terminal payment: " + reference);
        }
        System.out.println("  terminal: refunding " + cents + " cents for " + reference);
    }
}
