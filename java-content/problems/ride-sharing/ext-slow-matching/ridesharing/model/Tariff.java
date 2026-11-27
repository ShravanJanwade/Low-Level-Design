package ridesharing.model;

/** What a ride costs before surge, in cents: a base fare, a price per block and a price per started minute. */
public record Tariff(long baseCents, long centsPerBlock, long centsPerMinute) {
    private static final int FULL_PRICE_PERCENT = 100;

    public Tariff {
        if (baseCents < 0 || centsPerBlock < 0 || centsPerMinute < 0) {
            throw new IllegalArgumentException(
                    "Prices cannot be negative: " + baseCents + ", " + centsPerBlock + ", " + centsPerMinute);
        }
    }

    /** The fare for a ride of this many blocks and started minutes at a surge, rounded down to the cent. */
    public long fareCents(int blocks, long minutes, int surgePercent) {
        long beforeSurge = baseCents + centsPerBlock * blocks + centsPerMinute * minutes;
        return beforeSurge * surgePercent / FULL_PRICE_PERCENT;
    }
}
