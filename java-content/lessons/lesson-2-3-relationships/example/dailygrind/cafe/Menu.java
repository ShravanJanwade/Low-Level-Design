package dailygrind.cafe;

import java.util.List;
import java.util.stream.Collectors;

/** A menu lists items that exist on their own, so one drink can sit on several menus. */
public final class Menu {
    private final String title;
    private final List<MenuItem> items;

    public Menu(String title, List<MenuItem> items) {
        this.title = title;
        this.items = List.copyOf(items);
    }

    public String describe() {
        return title + ": " + items.stream().map(MenuItem::label).collect(Collectors.joining(", "));
    }
}
