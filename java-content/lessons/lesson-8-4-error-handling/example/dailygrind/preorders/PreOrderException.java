package dailygrind.preorders;

/** The base of every failure in the pre-order flow, so a driver can catch them all in one place. */
public abstract class PreOrderException extends RuntimeException {
    protected PreOrderException(String message) {
        super(message);
    }

    protected PreOrderException(String message, Throwable cause) {
        super(message, cause);
    }
}
