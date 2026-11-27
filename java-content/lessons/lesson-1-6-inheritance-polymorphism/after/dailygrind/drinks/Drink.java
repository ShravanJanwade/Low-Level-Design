package dailygrind.drinks;

import java.util.Objects;

/** Anything Daily Grind pours. Subclasses override steps() with their own recipe. */
public class Drink {
    private final String name;
    private final long priceCents;

    public Drink(String name, long priceCents) {
        this.name = Objects.requireNonNull(name, "name");
        if (priceCents < 0) {
            throw new IllegalArgumentException("price must not be negative: " + priceCents);
        }
        this.priceCents = priceCents;
    }

    public final String name() {
        return name;
    }

    public long priceCents() {
        return priceCents;
    }

    public long priceCents(int quantity) {
        return priceCents() * quantity;
    }

    public String steps() {
        return "pour and serve";
    }
}
