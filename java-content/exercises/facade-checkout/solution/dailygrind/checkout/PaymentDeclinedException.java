package dailygrind.checkout;

/** Thrown when a card cannot pay for an order. */
public class PaymentDeclinedException extends RuntimeException {
    public PaymentDeclinedException(String card) {
        super("card " + card + " was declined");
    }
}
