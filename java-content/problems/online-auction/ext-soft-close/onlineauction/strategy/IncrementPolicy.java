package onlineauction.strategy;

/** How much a new bid must beat the highest bid by. Marketplaces set this differently, so the house asks. */
@FunctionalInterface
public interface IncrementPolicy {
    long minimumIncrement(long highestCents);
}
