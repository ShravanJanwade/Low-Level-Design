package dailygrind.checkout;

/** Wires the café together: the one place that names the real payment provider. */
public final class CafeApp {
    private final PaymentGateway gateway = new CardTerminalGateway();

    public Checkout checkout() {
        return new Checkout(gateway);
    }

    public RefundDesk refundDesk() {
        return new RefundDesk(gateway);
    }
}
