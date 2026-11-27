package dailygrind.orders.strategy;

/** Student discount: one dollar off, never below zero. */
public final class StudentPricing implements PricingStrategy {
    private static final long DISCOUNT_CENTS = 100;

    @Override
    public long apply(long subtotalCents) {
        return Math.max(subtotalCents - DISCOUNT_CENTS, 0);
    }
}
