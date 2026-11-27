package dailygrind.tiers;

/** A loyalty tier, with the discount and the badge that go with it. */
public enum Tier {
    GOLD(15, "Gold member"),
    SILVER(5, "Silver member"),
    NONE(0, "Welcome");

    private final int discountPercent;
    private final String badge;

    Tier(int discountPercent, String badge) {
        this.discountPercent = discountPercent;
        this.badge = badge;
    }

    public int discountPercent() {
        return discountPercent;
    }

    public String badge() {
        return badge;
    }
}
