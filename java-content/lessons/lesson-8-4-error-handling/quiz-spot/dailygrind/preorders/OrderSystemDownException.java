package dailygrind.preorders;

/** A technical failure, translated: the till could not be reached. */
public final class OrderSystemDownException extends PreOrderException {
    public OrderSystemDownException(String message) {
        super(message);
    }
}
