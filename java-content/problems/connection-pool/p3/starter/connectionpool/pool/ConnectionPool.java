package connectionpool.pool;

import connectionpool.db.Connection;
import connectionpool.db.ConnectionFactory;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;

/** Lends at most maxSize database connections at once and takes them back, so a few connections serve many queries. */
public final class ConnectionPool {
    private final ConnectionFactory factory;
    private final Semaphore permits; // one for each connection that may be lent or opened right now
    private final Deque<Connection> idle = new ArrayDeque<>(); // guarded by this; the last one returned is first
    private int inUse; // guarded by this

    public ConnectionPool(ConnectionFactory factory, int maxSize) {
        if (maxSize < 1) {
            throw new IllegalArgumentException("A pool needs room for at least one connection, not " + maxSize);
        }
        this.factory = Objects.requireNonNull(factory, "factory");
        this.permits = new Semaphore(maxSize, true); // fair: callers get connections in the order they asked
    }

    /** Lends a connection, waiting while all of them are in use. */
    public Connection acquire() throws InterruptedException {
        permits.acquire();
        return lend();
    }

    /** Lends a connection, waiting at most the timeout for one to come free. */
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

    /** Part 3: how many broken connections the pool has thrown away. */
    public int evictedCount() {
        throw new UnsupportedOperationException(
                "Part 3: count the connections that failed isValid() and were closed for good");
    }

    /** Takes back the connection behind a handle that was just closed, and frees its permit. */
    void giveBack(Connection real) {
        synchronized (this) {
            inUse--;
            idle.addFirst(real);
        }
        permits.release();
    }

    /** The caller holds a permit: lend the newest idle connection, or open one. A failed open frees the permit. */
    private Connection lend() {
        Connection real;
        synchronized (this) {
            real = idle.pollFirst();
            inUse++;
        }
        if (real == null) {
            real = openOrGiveUp(); // outside the lock: opening a connection is slow
        }
        return new PooledConnection(real, this);
    }

    private Connection openOrGiveUp() {
        try {
            return factory.connect();
        } catch (RuntimeException failed) {
            synchronized (this) {
                inUse--;
            }
            permits.release();
            throw failed;
        }
    }
}
