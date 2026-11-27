package dailygrind.menu;

import java.util.Objects;

/** One thing a customer can order, with its price and calories. */
public record MenuItem(String name, long priceCents, int calories) implements MenuComponent {
    public MenuItem {
        Objects.requireNonNull(name, "name");
        if (priceCents < 0 || calories < 0) {
            throw new IllegalArgumentException("price and calories cannot be negative");
        }
    }

    @Override
    public <R> R accept(MenuVisitor<R> visitor) {
        return visitor.visit(this);
    }
}
