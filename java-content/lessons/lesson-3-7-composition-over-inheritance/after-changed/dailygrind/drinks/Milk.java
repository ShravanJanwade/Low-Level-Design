package dailygrind.drinks;

/** The milk in a drink, and what it adds to the name and the price. */
public enum Milk {
    DAIRY("", 0),
    OAT("oat ", 50);

    private final String prefix;
    private final long extraCents;

    Milk(String prefix, long extraCents) {
        this.prefix = prefix;
        this.extraCents = extraCents;
    }

    public String prefix() {
        return prefix;
    }

    public long extraCents() {
        return extraCents;
    }
}
