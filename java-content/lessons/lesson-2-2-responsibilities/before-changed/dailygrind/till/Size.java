package dailygrind.till;

/** The cup sizes Daily Grind sells, each with its price step. */
public enum Size {
    SMALL(0),
    MEDIUM(50),
    LARGE(100);

    private final long extraCents;

    Size(long extraCents) {
        this.extraCents = extraCents;
    }

    public long extraCents() {
        return extraCents;
    }
}
