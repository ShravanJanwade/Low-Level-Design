package dailygrind.desk;

import java.util.HashMap;
import java.util.Map;

/** Loyalty stamps per customer; ten stamps earn a free drink. */
public final class StampBook {
    private static final int STAMPS_FOR_FREE_DRINK = 10;

    private final Map<String, Integer> stamps = new HashMap<>();

    public void addStamp(String customer) {
        stamps.merge(customer, 1, Integer::sum);
    }

    public boolean freeDrinkDue(String customer) {
        return stamps.getOrDefault(customer, 0) >= STAMPS_FOR_FREE_DRINK;
    }
}
