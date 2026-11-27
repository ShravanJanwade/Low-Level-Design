package matchingengine.exception;

/** Thrown when an order reuses the id of an order the book has already accepted. */
public final class DuplicateOrderException extends RuntimeException {
    public DuplicateOrderException(String orderId) {
        super("Order id " + orderId + " has already been used");
    }
}
