package dailygrind.ordering;

/** The cup sizes Daily Grind sells, each with its price step and its cup. */
public enum Size {
    SMALL(0, 8),
    MEDIUM(50, 12),
    LARGE(100, 16);

    private final long extraCents;
    private final int cupOunces;

    Size(long extraCents, int cupOunces) {
        this.extraCents = extraCents;
        this.cupOunces = cupOunces;
    }

    public long extraCents() {
        return extraCents;
    }

    public int cupOunces() {
        return cupOunces;
    }
}
