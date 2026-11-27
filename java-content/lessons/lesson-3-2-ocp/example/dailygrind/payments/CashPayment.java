package dailygrind.payments;

/** Cash: no payment company in between, so no fee. */
public final class CashPayment implements PaymentMethod {
    @Override
    public String name() {
        return "cash";
    }

    @Override
    public long feeCents(long amountCents) {
        return 0;
    }
}
