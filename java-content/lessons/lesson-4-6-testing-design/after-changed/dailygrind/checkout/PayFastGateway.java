package dailygrind.checkout;

/** Connects PaymentGateway to PayFast, turning its declines into ours. */
public class PayFastGateway implements PaymentGateway {
    private final PayFastClient client = new PayFastClient();

    @Override
    public String charge(long cents) {
        try {
            return client.pay(cents);
        } catch (IllegalStateException e) {
            throw new PaymentDeclinedException(e.getMessage());
        }
    }

    @Override
    public void refund(String reference, long cents) {
        client.giveBack(reference, cents);
    }
}
