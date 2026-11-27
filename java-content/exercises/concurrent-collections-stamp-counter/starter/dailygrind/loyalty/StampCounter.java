package dailygrind.loyalty;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

/**
 * Loyalty stamps per customer, shared by every till. The map is a synchronized wrapper, so each
 * single call is thread-safe; stamp() still makes two calls.
 */
public final class StampCounter<K> {
    private final Map<K, Integer> stamps = Collections.synchronizedMap(new HashMap<>());

    /** Adds one stamp to the customer's card and returns the new count. */
    public int stamp(K customer) {
        int now = stamps.getOrDefault(customer, 0) + 1;
        stamps.put(customer, now);
        return now;
    }

    /** How many stamps the customer has; 0 for a customer with none. */
    public int stamps(K customer) {
        return stamps.getOrDefault(customer, 0);
    }

    /** A copy of every customer's stamps. */
    public Map<K, Integer> snapshot() {
        synchronized (stamps) {
            return Map.copyOf(stamps);
        }
    }
}
