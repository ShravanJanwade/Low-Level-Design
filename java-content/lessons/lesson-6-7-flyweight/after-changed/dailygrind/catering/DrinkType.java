package dailygrind.catering;

import java.util.Objects;

/** The flyweight: what every cup of one drink shares. It never changes, so one object serves every cup. */
public final class DrinkType {
    private final String name;
    private final long priceCents;
    private final byte[] icon;
    private final int calories;

    DrinkType(String name, long priceCents, byte[] icon, int calories) {
        this.name = Objects.requireNonNull(name, "name");
        this.priceCents = priceCents;
        this.icon = icon.clone();
        this.calories = calories;
    }

    /** The customer is extrinsic state: it comes in as an argument and is never stored here. */
    public String label(String customer) {
        return name + " (" + calories + " kcal) for " + customer;
    }

    public long priceCents() {
        return priceCents;
    }

    public int iconBytes() {
        return icon.length;
    }
}
