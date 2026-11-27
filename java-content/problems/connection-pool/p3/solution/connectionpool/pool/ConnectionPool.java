package connectionpool.pool;

import connectionpool.db.Connection;
import connectionpool.db.ConnectionFactory;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;

/** Lends at most maxSize working connections at once, takes them back, and throws away the ones that break. */
public final class ConnectionPool {
    private final ConnectionFactory factory;
    private final Semaphore permits; // one for each connection that may be lent or opened right now
    private final Deque<Connection> idle = new ArrayDeque<>(); // guarded by this; the last one returned is first
    private int inUse; // guarded by this
    private int evicted; // guarded by this

    public ConnectionPool(ConnectionFactory factory, int maxSize) {
        if (maxSize < 1) {
            throw new IllegalArgumentException("A pool needs room for at least one connection, not " + maxSize);
        }
        this.factory = Objects.requireNonNull(factory, "factory");
        this.permits = new Semaphore(maxSize, true); // fair: callers get connections in the order they asked
    }

    /** Lends a working connection, waiting while all of them are in use. */
    public Connection acquire() throws InterruptedException {
        permits.acquire();
        return lend();
    }

    /** Lends a working connection, waiting at most the timeout for one to come free. */
    public Connection acquire(long timeout, TimeUnit unit) throws InterruptedException {
        if (!permits.tryAcquire(timeout, unit)) {
            throw new PoolTimeoutException("No connection came free within " + timeout + " " + unit);
        }
        return lend();
    }

    public synchronized int idleCount() {
        return idle.size();
    }

    public synchronized int inUseCount() {
        return inUse;
    }

    /** How many broken connections the pool has thrown away. */
    public synchronized int evictedCount() {
        return evicted;
    }

    /** Takes back the connection behind a closed handle: a working one waits for the next caller, a broken one goes. */
    void giveBack(Connection real) {
        boolean working = real.isValid(); // outside the lock: a real check can take a network round trip
        synchronized (this) {
            inUse--;
            if (working) {
                idle.addFirst(real);
            }
        }
        if (!working) {
            evict(real);
        }
        permits.release();
    }

    /** The caller holds a permit: lend a working idle connection, evicting broken ones, or open a new one. */
    private Connection lend() {
        for (Connection real = takeIdle(); real != null; real = takeIdle()) {
            if (real.isValid()) { // outside the lock, like every check and every connect
                return handOut(real);
            }
            evict(real); // it broke while idle; the caller keeps its permit and tries again
        }
        return handOut(openOrGiveUp());
    }

    private synchronized Connection takeIdle() {
        return idle.pollFirst();
    }

    private Connection handOut(Connection real) {
        synchronized (this) {
            inUse++;
        }
        return new PooledConnection(real, this);
    }

    private Connection openOrGiveUp() {
        try {
            return factory.connect();
        } catch (RuntimeException failed) {
            permits.release();
            throw failed;
        }
    }

    /** Closes a broken connection for good. Its slot frees up when the caller's permit is released. */
    private void evict(Connection broken) {
        broken.close();
        synchronized (this) {
            evicted++;
        }
    }
}
