package dailygrind.cafe.exception;

/** Thrown when no order has the given id. */
public final class OrderNotFoundException extends RuntimeException {
    public OrderNotFoundException(String id) {
        super("No order " + id);
    }
}
