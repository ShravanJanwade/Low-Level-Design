package dailygrind.menu;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

/** A named part of a menu card, such as Drinks or Bakery, holding its items in order. */
public final class MenuSection {
    private String name;
    private final List<MenuItem> items = new ArrayList<>();

    public MenuSection(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    /** Copy constructor. Changing the copy must never change the original. */
    public MenuSection(MenuSection original) {
        throw new UnsupportedOperationException(
                "Copy the name, then put a copy of every item into this section's own list");
    }

    public String name() {
        return name;
    }

    public void rename(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    public MenuSection add(MenuItem item) {
        items.add(Objects.requireNonNull(item, "item"));
        return this;
    }

    public List<MenuItem> items() {
        return Collections.unmodifiableList(items);
    }

    public MenuItem item(String itemName) {
        for (MenuItem item : items) {
            if (item.name().equals(itemName)) {
                return item;
            }
        }
        throw new IllegalArgumentException("no item called " + itemName + " in " + name);
    }

    public String describe() {
        return name + ": " + items.stream().map(MenuItem::toString).collect(Collectors.joining(", "));
    }
}
