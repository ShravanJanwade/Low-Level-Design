package paymentflow.exception;

import paymentflow.model.PaymentStatus;

/** Thrown when a payment is asked for a move its status does not allow, such as refunding a declined payment. */
public final class InvalidPaymentStateException extends RuntimeException {
    public InvalidPaymentStateException(PaymentStatus status, String move) {
        super("Cannot " + move + " a payment that is " + status);
    }
}
