package dailygrind.menu;

import java.util.Objects;

/** Drink as a classic final class: by hand, everything the record generates for you. */
public final class Drink implements MenuItem {
    private final String name;
    private final long priceCents;

    public Drink(String name, long priceCents) {
        this.name = Objects.requireNonNull(name, "name");
        if (priceCents < 0) {
            throw new IllegalArgumentException("price must not be negative");
        }
        this.priceCents = priceCents;
    }

    @Override
    public String name() {
        return name;
    }

    @Override
    public long priceCents() {
        return priceCents;
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) {
            return true;
        }
        if (!(other instanceof Drink)) {
            return false;
        }
        Drink that = (Drink) other;
        return priceCents == that.priceCents && name.equals(that.name);
    }

    @Override
    public int hashCode() {
        return Objects.hash(name, priceCents);
    }

    @Override
    public String toString() {
        return "Drink[name=" + name + ", priceCents=" + priceCents + "]";
    }
}
