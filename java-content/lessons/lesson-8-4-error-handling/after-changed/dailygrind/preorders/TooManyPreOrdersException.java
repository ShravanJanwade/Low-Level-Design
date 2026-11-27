package dailygrind.preorders;

/** A domain error: this customer already has as many pre-orders waiting as the café allows. */
public final class TooManyPreOrdersException extends PreOrderException {
    public TooManyPreOrdersException(int limit) {
        super("You already have " + limit + " drinks waiting; collect one first");
    }
}
