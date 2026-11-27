package onlineauction.strategy;

/** The same increment at every price, such as 1.00. */
public final class FixedIncrement implements IncrementPolicy {
    private final long incrementCents;

    public FixedIncrement(long incrementCents) {
        if (incrementCents < 1) {
            throw new IllegalArgumentException("An increment must be at least one cent, got " + incrementCents);
        }
        this.incrementCents = incrementCents;
    }

    @Override
    public long minimumIncrement(long highestCents) {
        return incrementCents;
    }
}
