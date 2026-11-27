package dailygrind.till;

/** This month's promotion: 20% off, rounded down. */
public final class HappyHour implements Promotion {
    private static final long PERCENT_OFF = 20;

    @Override
    public long apply(long priceCents) {
        return priceCents - priceCents * PERCENT_OFF / 100;
    }
}
