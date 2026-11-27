package dailygrind.desk;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/** The front desk's helper: menu prices and loyalty stamps, in one class. */
public class CafeDesk {
    private final Map<String, Long> prices = new HashMap<>();
    private final Set<String> retired = new HashSet<>();
    private final Map<String, Integer> stamps = new HashMap<>();

    public Map<String, Long> prices() {
        return prices;
    }

    public Set<String> retired() {
        return retired;
    }

    public void addStamp(String customer) {
        stamps.merge(customer, 1, Integer::sum);
    }

    public boolean freeDrinkDue(String customer) {
        return stamps.getOrDefault(customer, 0) >= 10;
    }
}
