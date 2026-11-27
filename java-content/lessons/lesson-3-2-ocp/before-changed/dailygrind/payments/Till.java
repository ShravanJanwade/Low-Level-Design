package dailygrind.payments;

/** Takes payments and keeps the day's takings after fees. One branch per payment type. */
public class Till {
    private static final int CARD_FEE_PERCENT = 2;
    private static final long CARD_MIN_FEE_CENTS = 5;
    private static final int WALLET_FEE_PERCENT = 1;

    private long takingsCents;

    public void pay(long amountCents, PaymentType type) {
        long fee = switch (type) {
            case CASH -> 0;
            case CARD -> Math.max(CARD_MIN_FEE_CENTS, amountCents * CARD_FEE_PERCENT / 100);
            case MOBILE_WALLET -> amountCents * WALLET_FEE_PERCENT / 100;
        };
        takingsCents += amountCents - fee;
    }

    public long takingsCents() {
        return takingsCents;
    }
}
