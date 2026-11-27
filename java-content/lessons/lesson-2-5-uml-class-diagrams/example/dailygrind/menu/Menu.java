package dailygrind.menu;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/** A menu of one kind of item, such as drinks only. T is that kind. */
public final class Menu<T extends MenuItem> {
    private final List<T> items = new ArrayList<>();

    public void add(T item) {
        items.add(item);
    }

    public Optional<T> cheapest() {
        return items.stream().min(Comparator.comparingLong(MenuItem::priceCents));
    }

    public List<String> labels() {
        List<String> labels = new ArrayList<>();
        for (T item : items) {
            labels.add(item.label());
        }
        return labels;
    }
}
