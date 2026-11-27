package dailygrind.drinks;

import java.util.Objects;

/** A drink built from parts: a base recipe, a milk and a way of serving it. */
public final class Drink {
    private final String base;
    private final long basePriceCents;
    private final Milk milk;
    private final Serving serving;

    public Drink(String base, long basePriceCents, Milk milk, Serving serving) {
        this.base = Objects.requireNonNull(base, "base");
        this.basePriceCents = basePriceCents;
        this.milk = Objects.requireNonNull(milk, "milk");
        this.serving = Objects.requireNonNull(serving, "serving");
    }

    public String name() {
        return serving.prefix() + milk.prefix() + base;
    }

    public long priceCents() {
        return basePriceCents + milk.extraCents() + serving.extraCents();
    }

    public String label() {
        return name() + " " + priceCents();
    }
}
