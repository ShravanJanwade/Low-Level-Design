package dailygrind.menu;

import java.util.List;
import java.util.Objects;

/** One item on the menu, such as a latte: a leaf with a price. */
public record MenuItem(String name, long priceCents) implements MenuEntry {
    public MenuItem {
        Objects.requireNonNull(name, "name");
        if (priceCents < 0) {
            throw new IllegalArgumentException("price must not be negative");
        }
    }

    @Override
    public int itemCount() {
        return 1;
    }

    @Override
    public long totalCents() {
        return priceCents;
    }

    @Override
    public List<String> outline() {
        return List.of(name + " " + priceCents);
    }
}
