package dailygrind.orders;

import java.util.HashMap;
import java.util.Map;

/** Counts each customer's loyalty stamps: one per order, heard through the bus. */
public final class LoyaltyStamps {
    private final Map<String, Integer> stamps = new HashMap<>();

    public void onOrderPlaced(OrderPlaced event) {
        stamps.merge(event.customer(), 1, Integer::sum);
    }

    public int stamps(String customer) {
        return stamps.getOrDefault(customer, 0);
    }
}
