package dailygrind.orders.strategy;

/** Happy hour: 20% off the subtotal. */
public final class HappyHourPricing implements PricingStrategy {
    @Override
    public long apply(long subtotalCents) {
        return subtotalCents * 80 / 100; // 20% off, rounded down
    }
}
