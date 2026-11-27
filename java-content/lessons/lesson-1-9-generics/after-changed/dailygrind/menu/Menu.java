package dailygrind.menu;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/** One section of the menu, for any kind of MenuItem. */
public class Menu<T extends MenuItem> {
    private final List<T> items = new ArrayList<>();

    public void add(T item) {
        items.add(item);
    }

    public Optional<T> cheapest() {
        T best = null;
        for (T item : items) {
            if (best == null || item.priceCents() < best.priceCents()) {
                best = item;
            }
        }
        return Optional.ofNullable(best);
    }

    public List<T> atMost(long maxCents) {
        List<T> result = new ArrayList<>();
        for (T item : items) {
            if (item.priceCents() <= maxCents) {
                result.add(item);
            }
        }
        return result;
    }
}
