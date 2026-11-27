package dailygrind.menu;

import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.locks.Lock;
import java.util.concurrent.locks.ReentrantLock;

/** The café's prices, with the lock that guards them kept right beside them. */
public final class MenuPrices {
    private final Map<String, Long> prices; // guarded by lock
    private final Lock lock = new ReentrantLock();

    public MenuPrices(Map<String, Long> initial) {
        this.prices = new HashMap<>(initial);
    }

    /** The price of one drink, in cents. */
    public long priceOf(String item) {
        lock.lock();
        try {
            Long cents = prices.get(item);
            if (cents == null) {
                throw new IllegalArgumentException("Not on the menu: " + item);
            }
            return cents;
        } finally {
            lock.unlock();
        }
    }

    /** Every price, sorted by drink. */
    public String board() {
        lock.lock();
        try {
            return new TreeMap<>(prices).toString();
        } finally {
            lock.unlock();
        }
    }

    /** Changes several prices in one step, so no reader sees half of the change. */
    public void reprice(Map<String, Long> changes) {
        lock.lock();
        try {
            prices.putAll(changes);
        } finally {
            lock.unlock();
        }
    }
}
