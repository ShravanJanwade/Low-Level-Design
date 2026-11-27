package dailygrind.checkout;

/** Takes card payments. Checkout and refunds depend on this, never on a provider. */
public interface PaymentGateway {
    /** Charges the card and returns the payment's reference; throws PaymentDeclinedException. */
    String charge(long cents);

    /** Gives money back for an earlier payment. */
    void refund(String reference, long cents);
}
