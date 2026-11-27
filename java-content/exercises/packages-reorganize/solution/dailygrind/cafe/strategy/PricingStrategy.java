package dailygrind.cafe.strategy;

/** A rule that turns a subtotal into the price the customer pays. */
public interface PricingStrategy {
    long apply(long subtotalCents);
}
