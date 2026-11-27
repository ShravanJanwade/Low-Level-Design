package dailygrind.backoffice;

import java.util.HashMap;
import java.util.Map;

/** Stock on hand, counted in units per item. */
public final class Inventory {
    private final Map<String, Integer> stock = new HashMap<>();

    public void restock(String item, int units) {
        if (units <= 0) {
            throw new IllegalArgumentException("Restock at least one unit");
        }
        stock.merge(item, units, Integer::sum);
    }

    public void use(String item, int units) {
        int onHand = stockOf(item);
        if (units > onHand) {
            throw new IllegalStateException("Only " + onHand + " " + item + " left");
        }
        stock.put(item, onHand - units);
    }

    public int stockOf(String item) {
        return stock.getOrDefault(item, 0);
    }
}
