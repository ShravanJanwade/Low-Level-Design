package dailygrind.counter;

import java.util.Objects;

/** A café customer, who knows the discount their membership has earned. */
public class Customer {
    private static final int VISITS_FOR_DISCOUNT = 10;
    private static final int MEMBER_DISCOUNT_PERCENT = 10;

    private final String name;
    private final boolean member;
    private final int visits;

    public Customer(String name, boolean member, int visits) {
        this.name = Objects.requireNonNull(name, "name");
        this.member = member;
        this.visits = visits;
    }

    public String name() {
        return name;
    }

    public int discountPercent() {
        boolean earned = member && visits >= VISITS_FOR_DISCOUNT;
        return earned ? MEMBER_DISCOUNT_PERCENT : 0;
    }
}
