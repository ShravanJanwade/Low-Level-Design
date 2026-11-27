package dailygrind.ordering;

import java.util.HashMap;
import java.util.Map;

/** An in-memory inventory: portions per drink. */
public final class StockRoom implements Inventory {
    private final Map<String, Integer> portions = new HashMap<>();

    public StockRoom(Map<String, Integer> portions) {
        this.portions.putAll(portions);
    }

    @Override
    public boolean reserve(String drink) {
        int left = portions.getOrDefault(drink, 0);
        if (left == 0) {
            return false;
        }
        portions.put(drink, left - 1);
        return true;
    }

    @Override
    public void release(String drink) {
        portions.merge(drink, 1, Integer::sum);
    }
}
