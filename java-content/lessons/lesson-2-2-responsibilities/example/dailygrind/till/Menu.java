package dailygrind.till;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** The drinks Daily Grind sells. It holds the items, so it is the expert at finding one. */
public final class Menu {
    private final Map<String, MenuItem> byName = new HashMap<>();

    public Menu(List<MenuItem> items) {
        for (MenuItem item : items) {
            byName.put(item.name(), item);
        }
    }

    public Optional<MenuItem> find(String name) {
        return Optional.ofNullable(byName.get(name));
    }
}
