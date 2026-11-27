package dailygrind.menu;

import java.util.Objects;

/** A drink on the menu. Its price is still a double: replace it with Money. */
public final class MenuItem {
    private final String name;
    private final double price;

    public MenuItem(String name, double price) {
        this.name = Objects.requireNonNull(name, "name");
        this.price = price;
    }

    public String name() {
        return name;
    }

    public double price() {
        return price;
    }
}
