package dailygrind.orders.strategy;

/** A rule that turns an order's subtotal into the price the customer pays. */
public interface PricingStrategy {
    long apply(long subtotalCents);
}
