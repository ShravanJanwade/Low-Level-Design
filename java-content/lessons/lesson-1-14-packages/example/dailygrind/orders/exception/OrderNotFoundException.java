package dailygrind.orders.exception;

/** Thrown when an order id matches no stored order. */
public final class OrderNotFoundException extends RuntimeException {
    public OrderNotFoundException(String id) {
        super("No order " + id);
    }
}
