package dailygrind.sizes;

/** The cup sizes Daily Grind sells, each with its surcharge over a small. */
public enum CupSize {
    SMALL(0),
    MEDIUM(50),
    LARGE(80),
    EXTRA_LARGE(120);

    private final long surchargeCents;

    CupSize(long surchargeCents) {
        this.surchargeCents = surchargeCents;
    }

    public long priceCents(long basePriceCents) {
        return basePriceCents + surchargeCents;
    }
}
