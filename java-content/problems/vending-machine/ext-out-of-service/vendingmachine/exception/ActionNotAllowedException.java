package vendingmachine.exception;

/** Thrown when a button is pressed in a state that does not allow it, such as inserting a coin before choosing. */
public final class ActionNotAllowedException extends RuntimeException {
    public ActionNotAllowedException(String message) {
        super(message);
    }
}
