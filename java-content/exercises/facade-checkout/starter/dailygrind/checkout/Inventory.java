package dailygrind.checkout;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Stock on hand for each menu item. */
public final class Inventory {
    private final Map<String, Integer> stock = new HashMap<>();

    public void restock(String item, int count) {
        Objects.requireNonNull(item, "item");
        if (count <= 0) {
            throw new IllegalArgumentException("count must be positive");
        }
        stock.merge(item, count, Integer::sum);
    }

    public int count(String item) {
        return stock.getOrDefault(item, 0);
    }

    public boolean isAvailable(String item) {
        return count(item) > 0;
    }

    public void reserve(String item) {
        if (!isAvailable(item)) {
            throw new OutOfStockException(item);
        }
        stock.merge(item, -1, Integer::sum);
    }

    public void release(String item) {
        stock.merge(item, 1, Integer::sum);
    }
}
