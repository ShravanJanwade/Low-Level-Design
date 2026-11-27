package connectionpool.pool;

import connectionpool.db.Connection;
import connectionpool.db.ConnectionFactory;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;
import java.util.concurrent.TimeUnit;

/** Lends database connections and takes them back, so a few connections serve many queries. */
public final class ConnectionPool {
    private final ConnectionFactory factory;
    private final Deque<Connection> idle = new ArrayDeque<>(); // guarded by this; the last one returned is first
    private int inUse; // guarded by this

    public ConnectionPool(ConnectionFactory factory) {
        this.factory = Objects.requireNonNull(factory, "factory");
    }

    /** Part 2: a pool that lends at most maxSize connections at once. It replaces the constructor above. */
    public ConnectionPool(ConnectionFactory factory, int maxSize) {
        throw new UnsupportedOperationException(
                "Part 2: keep a fair Semaphore with one permit for each connection the pool may lend");
    }

    /** Part 2: lends a connection, waiting at most the timeout for one to come free. */
    public Connection acquire(long timeout, TimeUnit unit) throws InterruptedException {
        throw new UnsupportedOperationException(
                "Part 2: try to take a permit within the timeout, or throw PoolTimeoutException");
    }

    /** Lends the idle connection returned most recently, or opens a new one, wrapped so close gives it back. */
    public Connection acquire() throws InterruptedException {
        Connection real;
        synchronized (this) {
            real = idle.pollFirst();
        }
        if (real == null) {
            real = factory.connect(); // outside the lock: opening a connection is slow
        }
        synchronized (this) {
            inUse++;
        }
        return new PooledConnection(real, this);
    }

    public synchronized int idleCount() {
        return idle.size();
    }

    public synchronized int inUseCount() {
        return inUse;
    }

    /** Takes back the connection behind a handle that was just closed. Only PooledConnection calls this. */
    synchronized void giveBack(Connection real) {
        inUse--;
        idle.addFirst(real);
    }
}
