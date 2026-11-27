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

    /** Copy constructor. Changing the copy must never change the original. */
    public MenuItem(MenuItem original) {
        throw new UnsupportedOperationException("Copy the name and the price into this new item");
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
