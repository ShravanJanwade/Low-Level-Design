package dailygrind.menu;

import java.util.Objects;
import java.util.Set;

/** One thing a customer can order, with its price and the allergens it contains. */
public record MenuItem(String name, long priceCents, Set<Allergen> allergens)
        implements MenuComponent {
    public MenuItem {
        Objects.requireNonNull(name, "name");
        if (priceCents < 0) {
            throw new IllegalArgumentException("a price cannot be negative");
        }
        allergens = Set.copyOf(allergens);
    }

    @Override
    public <R> R accept(MenuVisitor<R> visitor) {
        return visitor.visit(this);
    }
}
