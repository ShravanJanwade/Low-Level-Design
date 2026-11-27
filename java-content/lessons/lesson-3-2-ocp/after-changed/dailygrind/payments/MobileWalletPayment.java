package dailygrind.payments;

/** Mobile wallet payments: the wallet company keeps 1%. A new class; nothing else was edited. */
public final class MobileWalletPayment implements PaymentMethod {
    private static final int FEE_PERCENT = 1;

    @Override
    public String name() {
        return "mobile wallet";
    }

    @Override
    public long feeCents(long amountCents) {
        return amountCents * FEE_PERCENT / 100;
    }
}
