package dailygrind.payments;

/** Refunds wallet charges, and only wallet charges. */
public final class WalletRefunder implements Refunder {
    private static final String PREFIX = "WAL-";

    @Override
    public String refund(String transactionId, long amountCents) {
        if (!transactionId.startsWith(PREFIX)) {
            throw new IllegalArgumentException("Not a wallet transaction: " + transactionId);
        }
        return "Refunded " + amountCents + " cents to wallet for " + transactionId;
    }
}
