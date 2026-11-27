package dailygrind.menu;

import java.util.Objects;

/** One dish or drink on a menu card, with a price that can change from season to season. */
public final class MenuItem {
    private final String name;
    private long priceCents;

    public MenuItem(String name, long priceCents) {
        this.name = Objects.requireNonNull(name, "name");
        setPriceCents(priceCents);
    }

    /** Copy constructor: a new item with the same name and price. */
    public MenuItem(MenuItem original) {
        this(original.name, original.priceCents);
    }

    public String name() {
        return name;
    }

    public long priceCents() {
        return priceCents;
    }

    public void setPriceCents(long priceCents) {
        if (priceCents < 0) {
            throw new IllegalArgumentException("a price must not be negative");
        }
        this.priceCents = priceCents;
    }

    @Override
    public String toString() {
        return name + " " + priceCents;
    }
}
