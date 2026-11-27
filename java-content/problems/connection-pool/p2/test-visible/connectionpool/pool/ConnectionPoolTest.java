package connectionpool.pool;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import connectionpool.db.Connection;
import connectionpool.db.FakeDatabase;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

@Timeout(10)
@DisplayName("ConnectionPool, parts 1 and 2")
class ConnectionPoolTest {
    private final FakeDatabase database = new FakeDatabase();
    private final ConnectionPool pool = new ConnectionPool(database, 4);

    @Test
    @DisplayName("acquire opens a new connection when none is idle")
    void opensWhenNoneIdle() throws InterruptedException {
        Connection handle = pool.acquire();

        assertEquals("db-1 ran SELECT 1", handle.query("SELECT 1"));
        assertEquals(1, database.connections().size());
    }

    @Test
    @DisplayName("a closed handle gives its connection back, and the next acquire reuses it")
    void reusesReturnedConnection() throws InterruptedException {
        Connection first = pool.acquire();
        first.close();

        Connection second = pool.acquire();

        assertEquals("db-1 ran SELECT 1", second.query("SELECT 1"));
        assertEquals(1, database.connections().size(), "no new connection should be opened");
    }

    @Test
    @DisplayName("the connection returned most recently is lent first")
    void lastReturnedFirst() throws InterruptedException {
        Connection a = pool.acquire();
        Connection b = pool.acquire();
        a.close();
        b.close();

        Connection next = pool.acquire();

        assertEquals("db-2 ran SELECT 1", next.query("SELECT 1"));
    }

    @Test
    @DisplayName("closing a handle keeps the real connection open for the next caller")
    void closeKeepsRealConnectionOpen() throws InterruptedException {
        Connection handle = pool.acquire();

        handle.close();

        assertFalse(database.connections().get(0).isClosed(), "close on a handle must not close the real connection");
    }

    @Test
    @DisplayName("a handle cannot be used after close")
    void closedHandleRefusesQueries() throws InterruptedException {
        Connection handle = pool.acquire();

        handle.close();

        assertThrows(IllegalStateException.class, () -> handle.query("SELECT 1"));
        assertFalse(handle.isValid(), "a closed handle is no longer valid");
    }

    @Test
    @DisplayName("closing a handle twice gives its connection back only once")
    void closeTwice() throws InterruptedException {
        Connection handle = pool.acquire();

        handle.close();
        handle.close();

        assertEquals(1, pool.idleCount());
        Connection a = pool.acquire();
        Connection b = pool.acquire();
        assertNotEquals(a.query("SELECT 1"), b.query("SELECT 1"), "one connection was lent to two callers");
    }

    @Test
    @DisplayName("idleCount and inUseCount follow every acquire and close")
    void counts() throws InterruptedException {
        Connection a = pool.acquire();
        Connection b = pool.acquire();
        assertEquals(0, pool.idleCount());
        assertEquals(2, pool.inUseCount());

        a.close();

        assertEquals(1, pool.idleCount());
        assertEquals(1, pool.inUseCount());
        b.close();
        assertEquals(2, pool.idleCount());
        assertEquals(0, pool.inUseCount());
    }

    @Test
    @DisplayName("a handle in try-with-resources goes back to the pool when the block ends")
    void tryWithResources() throws InterruptedException {
        try (Connection handle = pool.acquire()) {
            handle.query("SELECT 1");
            assertEquals(1, pool.inUseCount());
        }

        assertEquals(1, pool.idleCount());
        assertEquals(0, pool.inUseCount());
    }
}
