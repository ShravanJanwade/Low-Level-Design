package dailygrind.desk;

import java.util.HashMap;
import java.util.Map;

/** The front desk's helper: menu prices and loyalty stamps, in one class. */
public class CafeDesk {
    private final Map<String, Long> prices = new HashMap<>();
    private final Map<String, Integer> stamps = new HashMap<>();

    public Map<String, Long> prices() {
        return prices;
    }

    public void addStamp(String customer) {
        stamps.merge(customer, 1, Integer::sum);
    }

    public boolean freeDrinkDue(String customer) {
        return stamps.getOrDefault(customer, 0) >= 10;
    }
}
