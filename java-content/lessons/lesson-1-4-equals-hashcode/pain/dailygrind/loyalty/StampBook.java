package dailygrind.loyalty;

import java.util.HashMap;
import java.util.Map;

/** Counts loyalty stamps per customer; ten stamps earn a free drink. */
public class StampBook {
    private final Map<CustomerId, Integer> stamps = new HashMap<>();

    public void addStamp(CustomerId customer) {
        stamps.merge(customer, 1, Integer::sum);
    }

    public int stampsFor(CustomerId customer) {
        return stamps.getOrDefault(customer, 0);
    }
}
