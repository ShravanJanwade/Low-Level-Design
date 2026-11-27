package dailygrind.menu;

import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

/** The café's prices, with the lock that guards them kept right beside them. */
public final class MenuPrices {
    private final Map<String, Long> prices; // guarded by lock
    private final ReadWriteLock lock = new ReentrantReadWriteLock();

    public MenuPrices(Map<String, Long> initial) {
        this.prices = new HashMap<>(initial);
    }

    /** The price of one drink, in cents. */
    public long priceOf(String item) {
        lock.readLock().lock();
        try {
            Long cents = prices.get(item);
            if (cents == null) {
                throw new IllegalArgumentException("Not on the menu: " + item);
            }
            return cents;
        } finally {
            lock.readLock().unlock();
        }
    }

    /** Every price, sorted by drink. */
    public String board() {
        lock.readLock().lock();
        try {
            return new TreeMap<>(prices).toString();
        } finally {
            lock.readLock().unlock();
        }
    }

    /** Changes several prices in one step, so no reader sees half of the change. */
    public void reprice(Map<String, Long> changes) {
        lock.writeLock().lock();
        try {
            prices.putAll(changes);
        } finally {
            lock.writeLock().unlock();
        }
    }
}
