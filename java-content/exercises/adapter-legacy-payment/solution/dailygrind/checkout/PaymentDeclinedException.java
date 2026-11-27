package dailygrind.checkout;

/** Thrown when the card is refused, such as a declined or expired card. */
public final class PaymentDeclinedException extends RuntimeException {
    public PaymentDeclinedException(String reason) {
        super(reason);
    }
}
