package dailygrind.loyalty;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** Counts stamps per customer, keyed by the id's text because CustomerId has no equals. */
public class StampBook {
    private final Map<String, Integer> stamps = new HashMap<>();

    public void addStamp(CustomerId customer) {
        stamps.merge(key(customer), 1, Integer::sum);
    }

    public int stampsFor(CustomerId customer) {
        return stamps.getOrDefault(key(customer), 0);
    }

    private static String key(CustomerId customer) {
        return customer.value().trim().toUpperCase(Locale.ROOT);
    }
}
