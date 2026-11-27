package dailygrind.payments;

/** Card payments: the card company keeps 2%, and never less than 5 cents. */
public final class CardPayment implements PaymentMethod {
    private static final int FEE_PERCENT = 2;
    private static final long MIN_FEE_CENTS = 5;

    @Override
    public String name() {
        return "card";
    }

    @Override
    public long feeCents(long amountCents) {
        return Math.max(MIN_FEE_CENTS, amountCents * FEE_PERCENT / 100);
    }
}
