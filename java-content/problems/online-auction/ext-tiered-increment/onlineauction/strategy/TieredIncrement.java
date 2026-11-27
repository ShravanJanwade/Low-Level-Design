package onlineauction.strategy;

/** An increment that grows with the price: 1.00 below 100.00, 5.00 below 1,000.00, and 25.00 from there up. */
public final class TieredIncrement implements IncrementPolicy {
    private static final long MID_PRICE_CENTS = 10_000;
    private static final long HIGH_PRICE_CENTS = 100_000;
    private static final long LOW_STEP_CENTS = 100;
    private static final long MID_STEP_CENTS = 500;
    private static final long HIGH_STEP_CENTS = 2_500;

    @Override
    public long minimumIncrement(long highestCents) {
        if (highestCents < MID_PRICE_CENTS) {
            return LOW_STEP_CENTS;
        }
        return highestCents < HIGH_PRICE_CENTS ? MID_STEP_CENTS : HIGH_STEP_CENTS;
    }
}
