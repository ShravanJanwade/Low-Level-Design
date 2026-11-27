package dailygrind.pricing;

/** Weekend promotion: 15% off the subtotal. */
public final class WeekendPricing implements PricingStrategy {
    @Override
    public long apply(long subtotalCents) {
        return subtotalCents * 85 / 100; // 15% off, rounded down
    }
}
