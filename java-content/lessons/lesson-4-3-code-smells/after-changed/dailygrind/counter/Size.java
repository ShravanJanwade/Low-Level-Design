package dailygrind.counter;

/** A drink size and everything that depends on it: the price, the cup and the label. */
public enum Size {
    SMALL(350, 8, "small"),
    MEDIUM(400, 12, "medium"),
    LARGE(450, 16, "large"),
    EXTRA_LARGE(500, 20, "extra large");

    private final long priceCents;
    private final int cupOunces;
    private final String label;

    Size(long priceCents, int cupOunces, String label) {
        this.priceCents = priceCents;
        this.cupOunces = cupOunces;
        this.label = label;
    }

    public long priceCents() {
        return priceCents;
    }

    public int cupOunces() {
        return cupOunces;
    }

    public String label() {
        return label;
    }
}
