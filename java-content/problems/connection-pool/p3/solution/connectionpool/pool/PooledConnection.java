package connectionpool.pool;

import connectionpool.db.Connection;
import java.util.Objects;
import java.util.concurrent.atomic.AtomicBoolean;

/** The handle a caller gets: it passes queries to a pooled connection, and its close gives that connection back. */
final class PooledConnection implements Connection {
    private final Connection real;
    private final ConnectionPool pool;
    private final AtomicBoolean closed = new AtomicBoolean();

    PooledConnection(Connection real, ConnectionPool pool) {
        this.real = Objects.requireNonNull(real, "real");
        this.pool = Objects.requireNonNull(pool, "pool");
    }

    @Override
    public String query(String sql) {
        if (closed.get()) {
            throw new IllegalStateException("This connection was closed and given back to the pool");
        }
        return real.query(sql);
    }

    @Override
    public boolean isValid() {
        return !closed.get() && real.isValid();
    }

    /** Gives the connection back instead of closing it. Only the first close counts. */
    @Override
    public void close() {
        if (closed.compareAndSet(false, true)) {
            pool.giveBack(real);
        }
    }
}
