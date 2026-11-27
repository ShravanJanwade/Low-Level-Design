package connectionpool;

import connectionpool.db.Connection;
import connectionpool.db.FakeDatabase;
import connectionpool.pool.ConnectionPool;
import connectionpool.pool.PoolTimeoutException;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

/** Runs every part: handles that give connections back, a cap with a timeout, and broken connections evicted. */
public final class Main {
    public static void main(String[] args) throws InterruptedException {
        FakeDatabase database = new FakeDatabase();
        ConnectionPool pool = new ConnectionPool(database, 2);
        reuse(pool, database);
        capAndTimeout(pool, database);
        brokenConnections();
        idleTimeout();
    }

    /** A connection left idle longer than maxIdle is closed at the next acquire instead of being lent. */
    private static void idleTimeout() throws InterruptedException {
        FakeDatabase database = new FakeDatabase();
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        ConnectionPool pool = new ConnectionPool(database, 2, clock, Duration.ofMinutes(10));
        pool.acquire().close();
        clock.advance(Duration.ofMinutes(15));
        try (Connection next = pool.acquire()) {
            System.out.println("After 15 idle minutes, db-1 was closed and acquire opened another: "
                    + next.query("SELECT 1"));
        }
        System.out.println("db-1 closed for good: " + database.connections().get(0).isClosed()
                + ", evicted: " + pool.evictedCount());
    }

    /** One connection breaks while lent and another while idle; the pool evicts both and opens a replacement. */
    private static void brokenConnections() throws InterruptedException {
        FakeDatabase database = new FakeDatabase();
        ConnectionPool pool = new ConnectionPool(database, 2);
        Connection first = pool.acquire();
        Connection second = pool.acquire();
        database.connections().get(0).loseLink();
        first.close();
        System.out.println("db-1 lost its link while lent; on close it was evicted and closed for good: "
                + database.connections().get(0).isClosed());

        second.close();
        database.connections().get(1).loseLink();
        try (Connection next = pool.acquire()) {
            System.out.println("db-2 lost its link while idle; acquire evicted it and lent a new one: "
                    + next.query("SELECT 1"));
        }
        System.out.println("Evicted: " + pool.evictedCount() + ", opened: " + database.connections().size()
                + ", idle: " + pool.idleCount());
    }

    private static void reuse(ConnectionPool pool, FakeDatabase database) throws InterruptedException {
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

    /** Both connections are lent: a timed acquire gives up, and a waiting caller gets the next one returned. */
    private static void capAndTimeout(ConnectionPool pool, FakeDatabase database) throws InterruptedException {
        Connection first = pool.acquire();
        Connection second = pool.acquire();
        try {
            pool.acquire(50, TimeUnit.MILLISECONDS);
        } catch (PoolTimeoutException timedOut) {
            System.out.println("Both connections in use: " + timedOut.getMessage());
        }

        AtomicReference<String> waiterRan = new AtomicReference<>();
        Thread waiter = new Thread(() -> {
            try (Connection connection = pool.acquire()) {
                waiterRan.set(connection.query("SELECT 3"));
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        }, "waiter");
        waiter.start();
        first.close();
        waiter.join();
        second.close();
        System.out.println("A waiting caller got the connection given back: " + waiterRan.get());
        System.out.println("Connections opened: " + database.connections().size() + ", the cap is 2");
    }

    private static long openCount(FakeDatabase database) {
        return database.connections().stream().filter(connection -> !connection.isClosed()).count();
    }
}
