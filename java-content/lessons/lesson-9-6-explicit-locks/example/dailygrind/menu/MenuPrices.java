package dailygrind.menu;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.OptionalLong;
import java.util.TreeMap;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

/** The café's prices: tills read them together, and a reprice changes them alone. */
public final class MenuPrices {
    private final Map<String, Long> prices; // guarded by lock
    private final ReadWriteLock lock = new ReentrantReadWriteLock();

    public MenuPrices(Map<String, Long> initial) {
        this.prices = new HashMap<>(checked(initial));
    }

    /** The price of one drink, in cents. Waits while a reprice is under way. */
    public long priceOf(String item) {
        lock.readLock().lock();
        try {
            return lookUp(item);
        } finally {
            lock.readLock().unlock();
        }
    }

    /** Like priceOf, but gives up if the read lock is not free within the timeout. */
    public OptionalLong tryPriceOf(String item, long timeout, TimeUnit unit)
            throws InterruptedException {
        if (!lock.readLock().tryLock(timeout, unit)) {
            return OptionalLong.empty();
        }
        try {
            return OptionalLong.of(lookUp(item));
        } finally {
            lock.readLock().unlock();
        }
    }

    /** Every price, sorted by drink, all read at the same moment. */
    public Map<String, Long> board() {
        lock.readLock().lock();
        try {
            return new TreeMap<>(prices);
        } finally {
            lock.readLock().unlock();
        }
    }

    /** Changes several prices at once; no reader ever sees half of the change. */
    public void reprice(Map<String, Long> changes) {
        Map<String, Long> valid = checked(changes);
        lock.writeLock().lock();
        try {
            prices.putAll(valid);
        } finally {
            lock.writeLock().unlock();
        }
    }

    private long lookUp(String item) { // the caller holds the read lock
        Long cents = prices.get(Objects.requireNonNull(item, "item"));
        if (cents == null) {
            throw new IllegalArgumentException("Not on the menu: " + item);
        }
        return cents;
    }

    private static Map<String, Long> checked(Map<String, Long> changes) {
        Map<String, Long> copy = Map.copyOf(changes);
        for (long cents : copy.values()) {
            if (cents < 0) {
                throw new IllegalArgumentException("A price cannot be negative: " + cents);
            }
        }
        return copy;
    }
}
