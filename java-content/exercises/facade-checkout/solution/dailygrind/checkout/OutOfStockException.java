package dailygrind.checkout;

/** Thrown when an order asks for an item that has run out. */
public class OutOfStockException extends RuntimeException {
    public OutOfStockException(String item) {
        super(item + " is sold out");
    }
}
