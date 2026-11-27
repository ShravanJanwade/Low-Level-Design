package dailygrind.payments;

/** Charges a card through the card network. Transaction ids start with CARD-. */
public final class CardClient implements PaymentClient {
    private static final int LAST_DIGITS = 4;

    @Override
    public String charge(String accountId, long amountCents) {
        if (amountCents <= 0) {
            throw new IllegalArgumentException("A charge must be at least 1 cent: " + amountCents);
        }
        String lastDigits = accountId.substring(accountId.length() - LAST_DIGITS);
        return "CARD-" + lastDigits + "-" + amountCents;
    }
}
