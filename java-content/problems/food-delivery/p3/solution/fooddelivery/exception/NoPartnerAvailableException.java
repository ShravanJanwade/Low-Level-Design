package fooddelivery.exception;

/** Thrown when every delivery partner is already carrying an order. */
public final class NoPartnerAvailableException extends RuntimeException {
    public NoPartnerAvailableException(String orderId) {
        super("No delivery partner is free for order " + orderId);
    }
}
