package notification.exception;

/** Thrown when a provider could not deliver a message, for example because it is down. Worth trying again. */
public final class DeliveryException extends RuntimeException {
    public DeliveryException(String message) {
        super(message);
    }
}
