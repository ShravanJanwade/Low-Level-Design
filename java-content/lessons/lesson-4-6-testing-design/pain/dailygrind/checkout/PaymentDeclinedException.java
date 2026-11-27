package dailygrind.checkout;

/** Thrown when a card payment is refused. */
public class PaymentDeclinedException extends RuntimeException {
    public PaymentDeclinedException(String message) {
        super(message);
    }
}
