package dailygrind.stock;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** The subject: tracks units per ingredient and tells every listener about each change. */
public final class StockRoom {
    private final Map<String, Integer> units = new HashMap<>();
    private final List<StockListener> listeners = new ArrayList<>();

    public void subscribe(StockListener listener) {
        listeners.add(Objects.requireNonNull(listener, "listener"));
    }

    public void unsubscribe(StockListener listener) {
        listeners.remove(listener);
    }

    public void restock(String ingredient, int count) {
        change(ingredient, positive(count));
    }

    public void use(String ingredient, int count) {
        change(ingredient, -positive(count));
    }

    public int unitsOf(String ingredient) {
        return units.getOrDefault(ingredient, 0);
    }

    private void change(String ingredient, int delta) {
        int left = unitsOf(ingredient) + delta;
        if (left < 0) {
            throw new IllegalStateException("Only " + unitsOf(ingredient) + " " + ingredient + " left");
        }
        units.put(ingredient, left);
        for (StockListener listener : List.copyOf(listeners)) {
            listener.stockChanged(ingredient, left);
        }
    }

    private static int positive(int count) {
        if (count <= 0) {
            throw new IllegalArgumentException("count must be positive");
        }
        return count;
    }
}
