package dailygrind.menu;

import java.util.Map;
import java.util.Objects;
import java.util.concurrent.locks.ReadWriteLock;

/** The manager's screen for changing prices. */
public final class MenuEditor {
    private final Map<String, Long> prices; // guarded by lock
    private final ReadWriteLock lock;

    public MenuEditor(Map<String, Long> prices, ReadWriteLock lock) {
        this.prices = Objects.requireNonNull(prices, "prices");
        this.lock = Objects.requireNonNull(lock, "lock");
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
