package dailygrind.payments;

/** A payment provider's matching parts: a client, a validator and a refunder that work together. */
public interface PaymentProvider {
    PaymentClient client();

    PaymentValidator validator();

    Refunder refunder();
}
