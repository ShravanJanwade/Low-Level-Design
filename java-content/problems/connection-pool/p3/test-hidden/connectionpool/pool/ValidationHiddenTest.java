package connectionpool.pool;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import connectionpool.db.Connection;
import connectionpool.db.ConnectionFactory;
import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

@Timeout(10)
@DisplayName("ConnectionPool validation, part 3, hidden cases")
class ValidationHiddenTest {
    private final Threads threads = new Threads();
    private final TestDatabase database = new TestDatabase();

    @BeforeEach
    void noThreadsLeftOver() {
        Threads.failIfEarlierThreadsAreStuck();
    }

    @AfterEach
    void stopThreads() throws InterruptedException {
        threads.stopAll();
    }

    @Test
    @DisplayName("a working connection passes validation and goes back to the idle list")
    void workingConnectionReturns() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(database, 2);

        pool.acquire().close();

        assertEquals(1, pool.idleCount());
        assertEquals(0, pool.evictedCount());
        assertFalse(database.connection(0).isClosed());
    }

    @Test
    @DisplayName("acquire skips every broken idle connection until it finds a working one")
    void skipsBrokenIdleConnections() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(database, 3);
        Connection a = pool.acquire();
        Connection b = pool.acquire();
        Connection c = pool.acquire();
        c.close();
        b.close();
        a.close();
        database.connection(0).loseLink();
        database.connection(1).loseLink();

        Connection handle = pool.acquire();

        assertEquals("db-3 ran SELECT 1", handle.query("SELECT 1"));
        assertEquals(2, pool.evictedCount());
        assertEquals(0, pool.idleCount());
    }

    @Test
    @DisplayName("a broken connection is never lent, even when it is the only idle one")
    void neverLendsBroken() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(database, 1);
        pool.acquire().close();
        database.connection(0).loseLink();

        Connection handle = pool.acquire(1, TimeUnit.SECONDS);

        assertEquals("db-2 ran SELECT 1", handle.query("SELECT 1"));
        assertTrue(database.connection(0).isClosed());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a slow validation at acquire never holds up a caller giving a connection back")
    void slowBorrowValidationDoesNotBlock() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(database, 2);
        Connection first = pool.acquire();
        Connection second = pool.acquire();
        first.close();
        database.connection(0).armValidation();
        Thread borrower = threads.start(pool::acquire);
        try {
            database.connection(0).awaitValidationHeld(borrower);
            Thread giver = threads.start(second::close);
            assertFinishesWithoutWaitingFor(giver, borrower);
        } finally {
            database.connection(0).openValidation();
        }

        borrower.join(5_000);
        assertFalse(borrower.isAlive(), "the acquire never finished");
        assertEquals(List.of(), threads.problems());
        assertEquals(1, pool.idleCount());
        assertEquals(1, pool.inUseCount());
    }

    private static void assertFinishesWithoutWaitingFor(Thread other, Thread holder) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (other.isAlive()) {
            if (waitingForLockOf(other, holder)) {
                fail("giving a connection back waited while another connection was being validated:"
                        + " check isValid() outside the lock");
            }
            if (System.nanoTime() > deadline) {
                fail("giving the connection back never finished");
            }
            Thread.sleep(1);
        }
    }

    private static boolean waitingForLockOf(Thread waiter, Thread owner) {
        ThreadInfo info = ManagementFactory.getThreadMXBean().getThreadInfo(waiter.getId());
        return info != null && info.getLockInfo() != null && info.getLockOwnerId() == owner.getId();
    }

    /** Opens TestConnections named db-1, db-2 and so on, and keeps them for the test to break or gate. */
    private static final class TestDatabase implements ConnectionFactory {
        private final List<TestConnection> opened = new CopyOnWriteArrayList<>();

        @Override
        public Connection connect() {
            TestConnection connection = new TestConnection("db-" + (opened.size() + 1));
            opened.add(connection);
            return connection;
        }

        TestConnection connection(int index) {
            return opened.get(index);
        }
    }

    /** A connection the test can break, and whose next isValid can be held at a gate. */
    private static final class TestConnection implements Connection {
        private final String id;
        private final AtomicBoolean armed = new AtomicBoolean();
        private final CountDownLatch held = new CountDownLatch(1);
        private final CountDownLatch gate = new CountDownLatch(1);
        private volatile boolean linkLost;
        private volatile boolean closed;

        TestConnection(String id) {
            this.id = id;
        }

        @Override
        public String query(String sql) {
            return id + " ran " + sql;
        }

        @Override
        public boolean isValid() {
            if (armed.compareAndSet(true, false)) {
                held.countDown();
                try {
                    gate.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            return !linkLost && !closed;
        }

        @Override
        public void close() {
            closed = true;
        }

        void loseLink() {
            linkLost = true;
        }

        boolean isClosed() {
            return closed;
        }

        void armValidation() {
            armed.set(true);
        }

        void awaitValidationHeld(Thread caller) throws InterruptedException {
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
            while (held.getCount() > 0) {
                if (!caller.isAlive() || System.nanoTime() > deadline) {
                    fail("the pool never checked the idle connection with isValid() before lending it");
                }
                Thread.sleep(1);
            }
        }

        void openValidation() {
            gate.countDown();
        }
    }

    private interface Work {
        void run() throws Exception;
    }

    /** Starts daemon helper threads, remembers them, and interrupts the ones still running after each test. */
    private static final class Threads {
        private static final Set<Thread> EVERY_THREAD = ConcurrentHashMap.newKeySet();

        private final List<Thread> started = new CopyOnWriteArrayList<>();
        private final Queue<String> problems = new ConcurrentLinkedQueue<>();

        Thread start(Work work) {
            Thread thread = new Thread(() -> {
                try {
                    work.run();
                } catch (Exception e) {
                    problems.add(e.toString());
                }
            });
            thread.setDaemon(true);
            started.add(thread);
            EVERY_THREAD.add(thread);
            thread.start();
            return thread;
        }

        List<String> problems() {
            return List.copyOf(problems);
        }

        void stopAll() throws InterruptedException {
            started.forEach(Thread::interrupt);
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            for (Thread thread : started) {
                thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            }
        }

        static void failIfEarlierThreadsAreStuck() {
            EVERY_THREAD.removeIf(thread -> !thread.isAlive());
            if (!EVERY_THREAD.isEmpty()) {
                fail("Threads from an earlier test are still stuck in the pool: does acquire end when interrupted?");
            }
        }
    }
}
