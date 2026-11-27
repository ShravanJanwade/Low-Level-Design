package dailygrind.loyalty;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashSet;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.Semaphore;
import java.util.function.Supplier;

/** Lends a fixed number of loyalty connections to tills and takes them back for the next one. */
public final class ConnectionPool {
    private final Semaphore permits;
    private final Deque<LoyaltyConnection> idle = new ArrayDeque<>(); // guarded by this
    private final Set<LoyaltyConnection> leased = new HashSet<>(); // guarded by this

    public ConnectionPool(int size, Supplier<LoyaltyConnection> opener) {
        if (size < 1) {
            throw new IllegalArgumentException("a pool needs at least one connection");
        }
        Objects.requireNonNull(opener, "opener");
        for (int i = 0; i < size; i++) {
            idle.addLast(opener.get());
        }
        this.permits = new Semaphore(size, true);
    }

    /** Waits until a connection is free, then lends it out. */
    public LoyaltyConnection lease() throws InterruptedException {
        permits.acquire();
        return take();
    }

    /** Lends a connection only if one is free right now. */
    public Optional<LoyaltyConnection> tryLease() {
        return permits.tryAcquire() ? Optional.of(take()) : Optional.empty();
    }

    /** Takes a connection back, so the next till can reuse it. */
    public void giveBack(LoyaltyConnection connection) {
        synchronized (this) {
            if (!leased.remove(connection)) {
                throw new IllegalArgumentException("not leased from this pool");
            }
            idle.addFirst(connection);
        }
        permits.release();
    }

    public synchronized int available() {
        return idle.size();
    }

    private synchronized LoyaltyConnection take() {
        LoyaltyConnection connection = idle.removeFirst();
        leased.add(connection);
        return connection;
    }
}
