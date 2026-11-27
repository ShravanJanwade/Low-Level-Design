package dailygrind.stock;

import java.util.List;
import java.util.Set;
import java.util.TreeSet;

/** The manager's reorder list: ingredients that are running low. */
public final class ReorderList {
    private final Set<String> items = new TreeSet<>();

    public void add(String ingredient) {
        items.add(ingredient);
    }

    public void remove(String ingredient) {
        items.remove(ingredient);
    }

    public List<String> items() {
        return List.copyOf(items);
    }
}
