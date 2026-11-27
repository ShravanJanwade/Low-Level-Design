package connectionpool.pool;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import connectionpool.db.Connection;
import connectionpool.db.FakeConnection;
import connectionpool.db.FakeDatabase;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

@Timeout(10)
@DisplayName("ConnectionPool, parts 1 and 2, hidden cases")
class ConnectionPoolHiddenTest {
    private final FakeDatabase database = new FakeDatabase();
    private final ConnectionPool pool = new ConnectionPool(database, 4);

    @Test
    @DisplayName("rejects a null factory")
    void rejectsNullFactory() {
        assertThrows(NullPointerException.class, () -> new ConnectionPool(null, 4));
    }

    @Test
    @DisplayName("two handles in use at once wrap two different connections")
    void twoHandlesTwoConnections() throws InterruptedException {
        Connection a = pool.acquire();
        Connection b = pool.acquire();

        assertEquals("db-1 ran SELECT 1", a.query("SELECT 1"));
        assertEquals("db-2 ran SELECT 1", b.query("SELECT 1"));
    }

    @Test
    @DisplayName("acquire never hands out the factory's own connection object")
    void handsOutAStandIn() throws InterruptedException {
        Connection handle = pool.acquire();

        FakeConnection real = database.connections().get(0);
        assertNotSame(real, handle);
        assertFalse(handle instanceof FakeConnection, "lend a stand-in whose close gives the connection back");
    }

    @Test
    @DisplayName("a handle passes isValid through to its connection while it is open")
    void isValidPassesThrough() throws InterruptedException {
        Connection handle = pool.acquire();
        assertTrue(handle.isValid());

        database.connections().get(0).loseLink();

        assertFalse(handle.isValid(), "the handle should report what the connection reports");
    }
}
