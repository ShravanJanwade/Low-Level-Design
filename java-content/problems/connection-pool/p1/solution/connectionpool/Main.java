package connectionpool;

import connectionpool.db.Connection;
import connectionpool.db.FakeDatabase;
import connectionpool.pool.ConnectionPool;

/** Runs part 1: two queries at once open two connections, then closed handles give them back for reuse. */
public final class Main {
    public static void main(String[] args) throws InterruptedException {
        FakeDatabase database = new FakeDatabase();
        ConnectionPool pool = new ConnectionPool(database);

        Connection reports = pool.acquire();
        Connection orders = pool.acquire();
        System.out.println(reports.query("SELECT total FROM sales"));
        System.out.println(orders.query("SELECT * FROM orders"));
        reports.close();
        orders.close();
        System.out.println("Both handles closed: " + pool.idleCount() + " idle, " + pool.inUseCount() + " in use");

        try (Connection next = pool.acquire()) {
            System.out.println("The next query reuses a connection: " + next.query("SELECT 1"));
        }
        System.out.println("Connections opened: " + database.connections().size() + ", still open: " + openCount(database));

        try {
            reports.query("SELECT 2");
        } catch (IllegalStateException closed) {
            System.out.println("Using a closed handle: " + closed.getMessage());
        }
    }

    private static long openCount(FakeDatabase database) {
        return database.connections().stream().filter(connection -> !connection.isClosed()).count();
    }
}
