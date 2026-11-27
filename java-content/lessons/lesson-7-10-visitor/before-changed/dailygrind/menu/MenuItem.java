package dailygrind.menu;

import java.util.Objects;

/** One thing a customer can order, plus the code of every report that mentions it. */
public record MenuItem(String name, long priceCents, int calories) implements MenuComponent {
    public MenuItem {
        Objects.requireNonNull(name, "name");
    }

    @Override
    public int itemCount() {
        return 1;
    }

    @Override
    public int totalCalories() {
        return calories;
    }
}
