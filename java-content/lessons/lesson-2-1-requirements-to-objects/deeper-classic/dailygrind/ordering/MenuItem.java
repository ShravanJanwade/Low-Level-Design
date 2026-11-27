package dailygrind.ordering;

import java.util.Objects;

/** The MenuItem record written as a classic final class, for Java 8 to 15. */
public final class MenuItem {
    private final String name;
    private final long basePriceCents;

    public MenuItem(String name, long basePriceCents) {
        this.name = Objects.requireNonNull(name, "name");
        if (basePriceCents < 0) {
            throw new IllegalArgumentException("basePriceCents must not be negative");
        }
        this.basePriceCents = basePriceCents;
    }

    public String name() {
        return name;
    }

    public long basePriceCents() {
        return basePriceCents;
    }

    @Override
    public boolean equals(Object other) {
        if (!(other instanceof MenuItem)) {
            return false;
        }
        MenuItem that = (MenuItem) other;
        return name.equals(that.name) && basePriceCents == that.basePriceCents;
    }

    @Override
    public int hashCode() {
        return Objects.hash(name, basePriceCents);
    }
}
