package dailygrind.drinks;

/** How a drink is served, and what that adds to the name and the price. */
public enum Serving {
    HOT("", 0),
    ICED("iced ", 80);

    private final String prefix;
    private final long extraCents;

    Serving(String prefix, long extraCents) {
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
