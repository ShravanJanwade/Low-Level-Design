package dailygrind.menu;

import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;
import java.util.concurrent.locks.ReadWriteLock;

/** The menu board above the counter. */
public final class PriceBoard {
    private final Map<String, Long> prices; // guarded by lock
    private final ReadWriteLock lock;

    public PriceBoard(Map<String, Long> prices, ReadWriteLock lock) {
        this.prices = Objects.requireNonNull(prices, "prices");
        this.lock = Objects.requireNonNull(lock, "lock");
    }

    /** Every price, sorted by drink. */
    public String render() {
        lock.readLock().lock();
        try {
            return new TreeMap<>(prices).toString();
        } finally {
            lock.readLock().unlock();
        }
    }
}
