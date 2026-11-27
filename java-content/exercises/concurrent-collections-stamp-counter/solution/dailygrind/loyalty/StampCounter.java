package dailygrind.loyalty;

import java.util.Map;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;

/** Loyalty stamps per customer, shared by every till; tills stamping different customers never wait. */
public final class StampCounter<K> {
    private final ConcurrentHashMap<K, Integer> stamps = new ConcurrentHashMap<>();

    /** Adds one stamp to the customer's card and returns the new count. */
    public int stamp(K customer) {
        return stamps.merge(Objects.requireNonNull(customer, "customer"), 1, Integer::sum);
    }

    /** How many stamps the customer has; 0 for a customer with none. */
    public int stamps(K customer) {
        return stamps.getOrDefault(Objects.requireNonNull(customer, "customer"), 0);
    }

    /** A copy of every customer's stamps. */
    public Map<K, Integer> snapshot() {
        return Map.copyOf(stamps);
    }
}
