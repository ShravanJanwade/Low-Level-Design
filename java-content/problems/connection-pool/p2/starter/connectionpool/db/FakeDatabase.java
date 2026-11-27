package connectionpool.db;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;

/** Opens FakeConnections named db-1, db-2 and so on, and keeps them so a demo can look at them later. */
public final class FakeDatabase implements ConnectionFactory {
    private final AtomicInteger opened = new AtomicInteger();
    private final List<FakeConnection> connections = new CopyOnWriteArrayList<>();

    @Override
    public Connection connect() {
        FakeConnection connection = new FakeConnection("db-" + opened.incrementAndGet());
        connections.add(connection);
        return connection;
    }

    /** Every connection opened so far, oldest first. */
    public List<FakeConnection> connections() {
        return List.copyOf(connections);
    }
}
