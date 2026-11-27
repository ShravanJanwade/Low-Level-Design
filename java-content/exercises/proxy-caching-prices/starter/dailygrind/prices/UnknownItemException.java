package dailygrind.prices;

/** Thrown when the supplier has no price for an item. */
public class UnknownItemException extends RuntimeException {
    public UnknownItemException(String item) {
        super("no price for " + item);
    }
}
