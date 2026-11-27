package dailygrind.preorders;

/** A validation error: the request itself is wrong, so the customer can fix it and try again. */
public final class InvalidPreOrderException extends PreOrderException {
    public InvalidPreOrderException(String message) {
        super(message);
    }
}
