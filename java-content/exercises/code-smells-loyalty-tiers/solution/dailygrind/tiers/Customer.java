package dailygrind.tiers;

import java.util.Objects;

/** A café customer, who knows the discount and the badge their tier and visits earn. */
public class Customer {
    private static final int REGULAR_VISITS = 50;
    private static final int REGULAR_BONUS_PERCENT = 5;

    private final String name;
    private final Tier tier;
    private final int visits;

    private Customer(String name, Tier tier, int visits) {
        this.name = Objects.requireNonNull(name, "name");
        this.tier = Objects.requireNonNull(tier, "tier");
        this.visits = visits;
    }

    public static Customer gold(String name, int visits) {
        return new Customer(name, Tier.GOLD, visits);
    }

    public static Customer silver(String name, int visits) {
        return new Customer(name, Tier.SILVER, visits);
    }

    public static Customer regular(String name, int visits) {
        return new Customer(name, Tier.NONE, visits);
    }

    public String name() {
        return name;
    }

    public int discountPercent() {
        int bonus = visits >= REGULAR_VISITS ? REGULAR_BONUS_PERCENT : 0;
        return tier.discountPercent() + bonus;
    }

    public String badge() {
        return tier.badge();
    }
}
