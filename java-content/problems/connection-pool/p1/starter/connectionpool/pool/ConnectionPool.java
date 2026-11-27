package connectionpool.pool;

import connectionpool.db.Connection;
import connectionpool.db.ConnectionFactory;

/** Lends database connections and takes them back, so a few connections serve many queries. */
public final class ConnectionPool {

    public ConnectionPool(ConnectionFactory factory) {
        throw new UnsupportedOperationException("Part 1: keep the factory and an empty set of idle connections");
    }

    /** Lends the idle connection returned most recently, or opens a new one, wrapped so close gives it back. */
    public Connection acquire() throws InterruptedException {
        throw new UnsupportedOperationException(
                "Part 1: lend an idle connection or open one, inside a handle whose close gives it back");
    }

    public int idleCount() {
        throw new UnsupportedOperationException("Part 1: count the connections waiting to be lent");
    }

    public int inUseCount() {
        throw new UnsupportedOperationException("Part 1: count the connections lent out right now");
    }
}
