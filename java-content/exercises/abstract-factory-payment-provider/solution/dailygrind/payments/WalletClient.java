package dailygrind.payments;

/** Charges a mobile wallet. Transaction ids start with WAL-. */
public final class WalletClient implements PaymentClient {
    @Override
    public String charge(String accountId, long amountCents) {
        if (amountCents <= 0) {
            throw new IllegalArgumentException("A charge must be at least 1 cent: " + amountCents);
        }
        return "WAL-" + accountId + "-" + amountCents;
    }
}
