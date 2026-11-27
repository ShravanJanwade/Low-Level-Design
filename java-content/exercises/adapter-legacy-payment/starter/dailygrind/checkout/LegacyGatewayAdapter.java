package dailygrind.checkout;

/** Lets the old LegacyPaymentGateway stand in wherever Checkout expects a PaymentProcessor. */
public final class LegacyGatewayAdapter implements PaymentProcessor {

    public LegacyGatewayAdapter(LegacyPaymentGateway gateway) {
        throw new UnsupportedOperationException("Keep the gateway in a private final field");
    }

    @Override
    public PaymentReceipt charge(String cardToken, long amountCents) {
        throw new UnsupportedOperationException(
                "Translate the call for the gateway, then translate its result code back");
    }
}
