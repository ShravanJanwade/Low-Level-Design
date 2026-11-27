package dailygrind.ordering;

/** A way to pay for an order. Cash, cards and app wallets each implement it. */
public interface PaymentMethod {
    /** Takes the money and returns true, or returns false when the payment is declined. */
    boolean charge(long cents);
}
