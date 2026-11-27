package dailygrind.loyalty;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Stands in for the remote loyalty server. Opening a connection is the expensive part. */
public final class LoyaltyServer {
    private final String apiKey;
    private final Map<String, Integer> stamps = new HashMap<>(); // guarded by this
    private int opened; // guarded by this

    public LoyaltyServer(String apiKey) {
        this.apiKey = Objects.requireNonNull(apiKey, "apiKey");
    }

    public synchronized LoyaltyConnection connect(String key) {
        if (!apiKey.equals(key)) {
            throw new IllegalArgumentException("wrong API key");
        }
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
