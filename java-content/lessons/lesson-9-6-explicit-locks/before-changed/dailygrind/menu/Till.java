package dailygrind.menu;

import java.util.Map;
import java.util.Objects;
import java.util.concurrent.locks.ReadWriteLock;

/** Rings up drinks, reading prices from the map every class shares. */
public final class Till {
    private final Map<String, Long> prices; // guarded by lock
    private final ReadWriteLock lock;

    public Till(Map<String, Long> prices, ReadWriteLock lock) {
        this.prices = Objects.requireNonNull(prices, "prices");
        this.lock = Objects.requireNonNull(lock, "lock");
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
}
