package connectionpool.db;

import java.util.Objects;

/** An in-memory stand-in for a real connection: it answers queries, can lose its link on purpose, and remembers being closed. */
public final class FakeConnection implements Connection {
    private final String id;
    private volatile boolean linkLost;
    private volatile boolean closed;

    public FakeConnection(String id) {
        this.id = Objects.requireNonNull(id, "id");
    }

    public String id() {
        return id;
    }

    @Override
    public String query(String sql) {
        if (!isValid()) {
            throw new IllegalStateException(id + " cannot reach the database");
        }
        return id + " ran " + sql;
    }

    @Override
    public boolean isValid() {
        return !closed && !linkLost;
    }

    @Override
    public void close() {
        closed = true;
    }

    /** Simulates a dropped network link: the connection stays open but stops working. */
    public void loseLink() {
        linkLost = true;
    }

    public boolean isClosed() {
        return closed;
    }

    @Override
    public String toString() {
        return id;
    }
}
