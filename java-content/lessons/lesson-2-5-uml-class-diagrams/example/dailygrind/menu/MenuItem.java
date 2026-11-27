package dailygrind.menu;

import java.util.Objects;

/** Anything on the menu. Subclasses decide how an item is labeled. */
public abstract class MenuItem {
    protected final String name;
    private final long priceCents;

    protected MenuItem(String name, long priceCents) {
        this.name = Objects.requireNonNull(name, "name");
        this.priceCents = priceCents;
    }

    public long priceCents() {
        return priceCents;
    }

    public long priceWith(Discount discount) {
        return discount.apply(priceCents);
    }

    public abstract String label();

    long staffPriceCents() {
        return priceCents / 2;
    }
}
