package dailygrind.preorders;

/** A technical failure, translated: the till could not be reached. The original failure stays as the cause. */
public final class OrderSystemDownException extends PreOrderException {
    public OrderSystemDownException(String message, Throwable cause) {
        super(message, cause);
    }
}
