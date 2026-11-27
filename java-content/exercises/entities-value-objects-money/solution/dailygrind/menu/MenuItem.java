package dailygrind.menu;

import java.util.Objects;

/** A drink on the menu, with its price as Money. */
public final class MenuItem {
    private final String name;
    private final Money price;

    public MenuItem(String name, Money price) {
        this.name = Objects.requireNonNull(name, "name");
        this.price = Objects.requireNonNull(price, "price");
    }

    public String name() {
        return name;
    }

    public Money price() {
        return price;
    }
}
