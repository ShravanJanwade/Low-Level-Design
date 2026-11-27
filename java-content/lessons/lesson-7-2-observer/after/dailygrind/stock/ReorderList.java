package dailygrind.stock;

import java.util.List;
import java.util.Set;
import java.util.TreeSet;

/** The manager's reorder list: it decides for itself that three units or fewer is low. */
public final class ReorderList implements StockListener {
    private static final int LOW_LEVEL = 3;

    private final Set<String> items = new TreeSet<>();

    @Override
    public void stockChanged(String ingredient, int unitsLeft) {
        if (unitsLeft <= LOW_LEVEL) {
            items.add(ingredient);
        } else {
            items.remove(ingredient);
        }
    }

    public List<String> items() {
        return List.copyOf(items);
    }
}
