package dailygrind.menu;

import java.util.List;
import java.util.Objects;

/** A named group of menu components, plus its own copy of every report's logic. */
public record MenuSection(String name, List<MenuComponent> children) implements MenuComponent {
    public MenuSection {
        Objects.requireNonNull(name, "name");
        children = List.copyOf(children);
    }

    @Override
    public int itemCount() {
        int count = 0;
        for (MenuComponent child : children) {
            count += child.itemCount();
        }
        return count;
    }

    @Override
    public int totalCalories() {
        int total = 0;
        for (MenuComponent child : children) {
            total += child.totalCalories();
        }
        return total;
    }
}
