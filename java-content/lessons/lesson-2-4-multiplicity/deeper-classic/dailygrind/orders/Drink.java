package dailygrind.orders;

import java.util.Objects;

/** Drink written the classic way, as it would be before records (Java 16). */
public final class Drink {
    private final String name;
    private final long priceCents;

    public Drink(String name, long priceCents) {
        this.name = Objects.requireNonNull(name, "name");
        this.priceCents = priceCents;
    }

    public String name() {
        return name;
    }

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
