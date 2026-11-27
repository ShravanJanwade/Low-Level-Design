package dailygrind.menu;

import java.util.Collections;
import java.util.Map;
import java.util.SortedMap;
import java.util.TreeMap;

/** One version of the menu. It never changes: a new price means a new Menu. */
public record Menu(Map<String, Long> prices) {
    public Menu {
        prices = Collections.unmodifiableSortedMap(new TreeMap<>(prices));
    }

    /** The price of one drink, in cents. */
    public long priceOf(String item) {
        Long cents = prices.get(item);
        if (cents == null) {
            throw new IllegalArgumentException("Not on the menu: " + item);
        }
        return cents;
    }

    /** A copy of this menu with one price changed. */
    public Menu withPrice(String item, long cents) {
        SortedMap<String, Long> changed = new TreeMap<>(prices);
        changed.put(item, cents);
        return new Menu(changed);
    }
}
