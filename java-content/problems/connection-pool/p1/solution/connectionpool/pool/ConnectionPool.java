package connectionpool.pool;

import connectionpool.db.Connection;
import connectionpool.db.ConnectionFactory;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;

/** Lends database connections and takes them back, so a few connections serve many queries. */
public final class ConnectionPool {
    private final ConnectionFactory factory;
    private final Deque<Connection> idle = new ArrayDeque<>(); // guarded by this; the last one returned is first
    private int inUse; // guarded by this

    public ConnectionPool(ConnectionFactory factory) {
        this.factory = Objects.requireNonNull(factory, "factory");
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
