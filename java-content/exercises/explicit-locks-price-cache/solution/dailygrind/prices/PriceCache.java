package dailygrind.prices;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;

/** Keeps head office's prices close to the tills: tills read together, a load or reprice works alone. */
public final class PriceCache {
    private final HeadOffice headOffice;
    private final Map<String, Long> prices = new HashMap<>(); // guarded by lock
    private final ReadWriteLock lock = new ReentrantReadWriteLock();

    public PriceCache(HeadOffice headOffice) {
        this.headOffice = Objects.requireNonNull(headOffice, "headOffice");
    }

    /** The cached price of a drink, asking head office the first time it is requested. */
    public long price(String item) {
        Objects.requireNonNull(item, "item");
        Long cents = cached(item);
        return cents != null ? cents : load(item);
    }

    /** Sets a new price that every till sees from now on. */
    public void reprice(String item, long cents) {
        Objects.requireNonNull(item, "item");
        if (cents < 0) {
            throw new IllegalArgumentException("A price cannot be negative: " + cents);
        }
        lock.writeLock().lock();
        try {
            prices.put(item, cents);
        } finally {
            lock.writeLock().unlock();
        }
    }

    private Long cached(String item) {
        lock.readLock().lock();
        try {
            return prices.get(item);
        } finally {
            lock.readLock().unlock();
        }
    }

    private long load(String item) {
        lock.writeLock().lock();
        try {
            Long cents = prices.get(item); // another till may have loaded it while this one waited
            if (cents == null) {
                cents = headOffice.priceOf(item);
                prices.put(item, cents);
            }
            return cents;
        } finally {
            lock.writeLock().unlock();
        }
    }
}
