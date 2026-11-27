package vendingmachine.exception;

/** Thrown when a payment method refuses to pay, such as a card without enough balance. */
public final class PaymentDeclinedException extends RuntimeException {
    public PaymentDeclinedException(String message) {
        super(message);
    }
}
