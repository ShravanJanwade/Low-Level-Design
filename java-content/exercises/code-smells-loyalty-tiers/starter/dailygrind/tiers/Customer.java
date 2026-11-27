package dailygrind.tiers;

import java.util.Objects;

/** A café customer: a name, a loyalty tier ("GOLD", "SILVER" or "NONE") and a visit count. */
public class Customer {
    private final String name;
    private final String tier;
    private final int visits;

    private Customer(String name, String tier, int visits) {
        this.name = Objects.requireNonNull(name, "name");
        this.tier = tier;
        this.visits = visits;
    }

    public static Customer gold(String name, int visits) {
        return new Customer(name, "GOLD", visits);
    }

    public static Customer silver(String name, int visits) {
        return new Customer(name, "SILVER", visits);
    }

    public static Customer regular(String name, int visits) {
        return new Customer(name, "NONE", visits);
    }

    public String getName() {
        return name;
    }

    public String getTier() {
        return tier;
    }

    public int getVisits() {
        return visits;
    }
}
