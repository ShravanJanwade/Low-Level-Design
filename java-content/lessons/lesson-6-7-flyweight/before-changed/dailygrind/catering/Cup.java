package dailygrind.catering;

import java.util.Objects;

/** One cup in an order, carrying everything needed to price and label it. */
public final class Cup {
    private final String drink;
    private final long priceCents;
    private final byte[] icon;
    private final int calories;
    private final String customer;

    public Cup(String drink, long priceCents, byte[] icon, int calories, String customer) {
        this.drink = Objects.requireNonNull(drink, "drink");
        this.priceCents = priceCents;
        this.icon = icon.clone();
        this.calories = calories;
        this.customer = Objects.requireNonNull(customer, "customer");
    }

    public String label() {
        return drink + " (" + calories + " kcal) for " + customer;
    }

    public long priceCents() {
        return priceCents;
    }

    /** Bytes of icon this cup holds on its own. */
    public int iconBytes() {
        return icon.length;
    }
}
