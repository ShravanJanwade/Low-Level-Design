package dailygrind.payments;

/** The card family: a client, a validator and a refunder that all speak to the card network. */
public final class CardProvider implements PaymentProvider {
    @Override
    public PaymentClient client() {
        return new CardClient();
    }

    @Override
    public PaymentValidator validator() {
        return new CardValidator();
    }

    @Override
    public Refunder refunder() {
        return new CardRefunder();
    }
}
