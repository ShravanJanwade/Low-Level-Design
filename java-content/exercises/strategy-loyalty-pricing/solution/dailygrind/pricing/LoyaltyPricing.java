package dailygrind.pricing;

/** Loyalty members: 10% off the subtotal. */
public final class LoyaltyPricing implements PricingStrategy {
    @Override
    public long apply(long subtotalCents) {
        return subtotalCents * 90 / 100; // 10% off, rounded down
    }
}
