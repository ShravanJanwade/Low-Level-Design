package dailygrind.sales;

import java.util.Objects;

/** MenuItem as a hand-written immutable class, the form to use before Java 16. */
public final class MenuItem {
    private final String name;
    private final long priceCents;

    public MenuItem(String name, long priceCents) {
        this.name = Objects.requireNonNull(name, "name");
        if (priceCents < 0) {
            throw new IllegalArgumentException("price must not be negative: " + priceCents);
        }
        this.priceCents = priceCents;
    }

    public String name() {
        return name;
    }

    public long priceCents() {
        return priceCents;
    }

    public MenuItem withPriceCents(long newPriceCents) {
        return new MenuItem(name, newPriceCents);
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) {
            return true;
        }
        if (!(other instanceof MenuItem)) {
            return false;
        }
        MenuItem that = (MenuItem) other;
        return priceCents == that.priceCents && name.equals(that.name);
    }

    @Override
    public int hashCode() {
        return Objects.hash(name, priceCents);
    }

    @Override
    public String toString() {
        return "MenuItem[name=" + name + ", priceCents=" + priceCents + "]";
    }
}
