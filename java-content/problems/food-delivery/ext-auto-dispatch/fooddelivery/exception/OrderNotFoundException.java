package fooddelivery.exception;

/** Thrown for an order id the app never issued. */
public final class OrderNotFoundException extends RuntimeException {
    public OrderNotFoundException(String orderId) {
        super("No order with id " + orderId);
    }
}
