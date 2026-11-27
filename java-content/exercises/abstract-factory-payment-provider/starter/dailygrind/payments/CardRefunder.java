package dailygrind.payments;

/** Refunds card charges, and only card charges. */
public final class CardRefunder implements Refunder {
    private static final String PREFIX = "CARD-";

    @Override
    public String refund(String transactionId, long amountCents) {
        if (!transactionId.startsWith(PREFIX)) {
            throw new IllegalArgumentException("Not a card transaction: " + transactionId);
        }
        return "Refunded " + amountCents + " cents to card for " + transactionId;
    }
}
