package dailygrind.ordering;

import java.util.HashMap;
import java.util.Map;

/** Counts how many portions of each drink the café can still make. */
public final class Inventory {
    private final Map<String, Integer> portions = new HashMap<>();

    public Inventory(Map<String, Integer> portions) {
        this.portions.putAll(portions);
    }

    public boolean reserve(String drink) {
        int left = portions.getOrDefault(drink, 0);
        if (left == 0) {
            return false;
        }
        portions.put(drink, left - 1);
        return true;
    }
}
