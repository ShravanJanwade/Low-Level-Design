package dailygrind.loyalty;

import java.util.HashMap;
import java.util.Map;

/** Counts stamps per customer, keyed by the id's text because CustomerId has no equals. */
public class StampBook {
    private final Map<String, Integer> stamps = new HashMap<>();

    public void addStamp(CustomerId customer) {
        stamps.merge(customer.value(), 1, Integer::sum);
    }

    public int stampsFor(CustomerId customer) {
        return stamps.getOrDefault(customer.value(), 0);
    }
}
