package dailygrind.loyalty;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Every loyalty stamp the café has given, by customer. There must be exactly one ledger. */
public final class StampLedger {
    private static final long LOAD_MILLIS = 50;

    private final Map<String, Integer> stamps = new ConcurrentHashMap<>();

    private StampLedger() {
        loadSavedCards();
    }

    /** Holds the ledger. Java builds it the first time Holder is used, once, while other threads wait. */
    private static final class Holder {
        private static final StampLedger INSTANCE = new StampLedger();
    }

    /** Returns the one ledger, building it on first use. Safe when many tills call at once. */
    public static StampLedger getInstance() {
        return Holder.INSTANCE;
    }

    public void addStamp(String customer) {
        stamps.merge(customer, 1, Integer::sum);
    }

    public int stamps(String customer) {
        return stamps.getOrDefault(customer, 0);
    }

    /** Stands in for reading the saved stamp cards from disk, which takes a moment. */
    private static void loadSavedCards() {
        try {
            Thread.sleep(LOAD_MILLIS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
