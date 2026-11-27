package dailygrind.till;

/** The cup sizes Daily Grind sells: a small, closed set of surcharges. */
public enum CupSize {
    SMALL(0),
    MEDIUM(50),
    LARGE(80);

    private final long surchargeCents;

    CupSize(long surchargeCents) {
        this.surchargeCents = surchargeCents;
    }

    public long priceCents(long basePriceCents) {
        return basePriceCents + surchargeCents;
    }
}
