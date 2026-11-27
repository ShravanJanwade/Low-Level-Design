package dailygrind.loyalty;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Stands in for the remote loyalty server. Opening a connection is the expensive part. */
public final class LoyaltyServer {
    private final Map<String, Integer> stamps = new HashMap<>(); // guarded by this
    private int opened; // guarded by this

    public synchronized LoyaltyConnection connect() {
        opened++;
        return new LoyaltyConnection(this, opened);
    }

    public synchronized int opened() {
        return opened;
    }

    public synchronized int stamps(String customer) {
        return stamps.getOrDefault(customer, 0);
    }

    synchronized void addStamp(String customer) {
        stamps.merge(Objects.requireNonNull(customer, "customer"), 1, Integer::sum);
    }
}
