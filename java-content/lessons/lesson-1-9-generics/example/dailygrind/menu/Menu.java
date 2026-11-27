package dailygrind.menu;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

/** One section of the menu, holding items of exactly one kind, such as drinks or pastries. */
public final class Menu<T extends MenuItem> {
    private final List<T> items = new ArrayList<>();

    public void add(T item) {
        items.add(Objects.requireNonNull(item, "item"));
    }

    /** Only reads from more, so it accepts a collection of T or of any subtype of T. */
    public void addAll(Collection<? extends T> more) {
        for (T item : more) {
            add(item);
        }
    }

    /** Only writes into target, so it accepts a collection of T or of any supertype of T. */
    public void copyTo(Collection<? super T> target) {
        target.addAll(items);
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

    public List<T> items() {
        return List.copyOf(items);
    }
}
