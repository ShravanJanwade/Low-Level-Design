package dailygrind.payments;

/** The wallet family: a client, a validator and a refunder that all speak to the wallet service. */
public final class WalletProvider implements PaymentProvider {
    @Override
    public PaymentClient client() {
        return new WalletClient();
    }

    @Override
    public PaymentValidator validator() {
        return new WalletValidator();
    }

    @Override
    public Refunder refunder() {
        return new WalletRefunder();
    }
}
