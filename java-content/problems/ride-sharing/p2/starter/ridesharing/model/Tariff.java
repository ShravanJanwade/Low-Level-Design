package ridesharing.model;

/** What a ride costs before surge, in cents: a base fare, a price per block and a price per started minute. */
public record Tariff(long baseCents, long centsPerBlock, long centsPerMinute) {
    public Tariff {
        if (baseCents < 0 || centsPerBlock < 0 || centsPerMinute < 0) {
            throw new IllegalArgumentException(
                    "Prices cannot be negative: " + baseCents + ", " + centsPerBlock + ", " + centsPerMinute);
        }
    }
}
