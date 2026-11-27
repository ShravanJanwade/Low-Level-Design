package paymentflow.exception;

/** Thrown for a payment id the service never issued. */
public final class PaymentNotFoundException extends RuntimeException {
    public PaymentNotFoundException(String paymentId) {
        super("No payment has the id " + paymentId);
    }
}
