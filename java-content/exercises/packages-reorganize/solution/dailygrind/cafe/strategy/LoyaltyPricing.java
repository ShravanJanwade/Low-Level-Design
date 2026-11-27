package dailygrind.cafe.strategy;

/** Loyalty members get 10% off. */
public final class LoyaltyPricing implements PricingStrategy {
    @Override
    public long apply(long subtotalCents) {
        return subtotalCents * 90 / 100;
    }
}
