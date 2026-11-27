package dailygrind.checkout;

/** The client library for PayFast, the café's new card provider. */
public class PayFastClient {
    private static final long LIMIT_CENTS = 100_000;
    private int nextReference = 1;

    public String pay(long cents) {
        if (cents > LIMIT_CENTS) {
            throw new IllegalStateException("PayFast declined the card");
        }
        return "PF-" + nextReference++;
    }

    public void giveBack(String reference, long cents) {
        if (!reference.startsWith("PF-")) {
            throw new IllegalArgumentException("Not a PayFast payment: " + reference);
        }
    }
}
