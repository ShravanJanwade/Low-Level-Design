package connectionpool.pool;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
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
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

/** The races hold one thread inside a connection's isValid, then check what another thread can do meanwhile. */
@Timeout(10)
@DisplayName("ConnectionPool validation, part 3")
class ValidationTest {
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
    @DisplayName("a connection that broke while lent is evicted when its handle closes, and closed for good")
    void evictOnReturn() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(database, 2);
        Connection handle = pool.acquire();
        database.connection(0).loseLink();

        handle.close();

        assertEquals(0, pool.idleCount(), "a broken connection must not go back to the idle list");
        assertEquals(0, pool.inUseCount());
        assertTrue(database.connection(0).isClosed(), "close an evicted connection for good");
        assertEquals(1, pool.evictedCount());
    }

    @Test
    @DisplayName("a connection that broke while idle is evicted at acquire, and the caller gets a working one")
    void evictOnBorrow() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(database, 2);
        pool.acquire().close();
        database.connection(0).loseLink();

        Connection handle = pool.acquire();

        assertEquals("db-2 ran SELECT 1", handle.query("SELECT 1"));
        assertTrue(database.connection(0).isClosed());
        assertEquals(1, pool.evictedCount());
    }

    @Test
    @DisplayName("evicting frees the slot, so the pool can open up to its cap again")
    void evictionFreesSlot() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(database, 1);
        Connection handle = pool.acquire();
        database.connection(0).loseLink();
        handle.close();

        Connection next = pool.acquire(1, TimeUnit.SECONDS);

        assertEquals("db-2 ran SELECT 1", next.query("SELECT 1"));
        assertEquals(1, pool.inUseCount());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a slow validation of one connection never holds up another caller's acquire")
    void slowValidationDoesNotBlock() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(database, 2);
        Connection first = pool.acquire();
        Connection second = pool.acquire();
        second.close();
        database.connection(0).armValidation();
        Thread closer = threads.start(first::close);
        AtomicReference<String> borrowed = new AtomicReference<>();
        try {
            database.connection(0).awaitValidationHeld(closer);
            Thread borrower = threads.start(() -> {
                try (Connection connection = pool.acquire(5, TimeUnit.SECONDS)) {
                    borrowed.set(connection.query("SELECT 1"));
                }
            });
            assertFinishesWithoutWaitingFor(borrower, closer);
        } finally {
            database.connection(0).openValidation();
        }

        threads.join(closer);
        assertEquals(List.of(), threads.problems());
        assertEquals("db-2 ran SELECT 1", borrowed.get());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("closing one handle from two threads at once gives its connection back once")
    void doubleCloseRace() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(database, 2);
        Connection handle = pool.acquire();
        database.connection(0).armValidation();
        Thread firstCloser = threads.start(handle::close);
        try {
            database.connection(0).awaitValidationHeld(firstCloser);
            Thread secondCloser = threads.start(handle::close);
            threads.join(secondCloser);
        } finally {
            database.connection(0).openValidation();
        }

        threads.join(firstCloser);
        assertEquals(List.of(), threads.problems());
        assertEquals(1, pool.idleCount(), "the connection was given back twice");
        Connection a = pool.acquire(1, TimeUnit.SECONDS);
        Connection b = pool.acquire(1, TimeUnit.SECONDS);
        assertNotEquals(a.query("SELECT 1"), b.query("SELECT 1"), "one connection was lent to two callers");
    }

    /** Passes once the other thread finishes; fails if it waits for a lock the holder owns. */
    private static void assertFinishesWithoutWaitingFor(Thread other, Thread holder) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (other.isAlive()) {
            if (waitingForLockOf(other, holder)) {
                fail("an acquire waited while another connection was being validated: check isValid() outside the lock");
            }
            if (System.nanoTime() > deadline) {
                fail("the acquire never finished");
            }
            Thread.sleep(1);
        }
    }

    private static boolean waitingForLockOf(Thread waiter, Thread owner) {
        ThreadInfo info = ManagementFactory.getThreadMXBean().getThreadInfo(waiter.getId());
        return info != null && info.getLockInfo() != null && info.getLockOwnerId() == owner.getId();
    }

    /** Opens TestConnections named db-1, db-2 and so on, and keeps them for the test to break or gate. */
    static final class TestDatabase implements ConnectionFactory {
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
    static final class TestConnection implements Connection {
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

        /** Waits until the caller is held inside isValid; fails at once if it finished without calling it. */
        void awaitValidationHeld(Thread caller) throws InterruptedException {
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
            while (held.getCount() > 0) {
                if (!caller.isAlive() || System.nanoTime() > deadline) {
                    fail("the pool never checked the connection with isValid() before taking it back");
                }
                Thread.sleep(1);
            }
        }

        void openValidation() {
            gate.countDown();
        }
    }

    /** Work for a helper thread; anything it throws is recorded as a problem. */
    interface Work {
        void run() throws Exception;
    }

    /** Starts daemon helper threads, remembers them, and interrupts the ones still running after each test. */
    static final class Threads {
        /** Every helper thread any test in this class has started, in every run so far. */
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

        /** Waits up to five seconds; a thread still inside the pool fails the test. */
        void join(Thread thread) throws InterruptedException {
            thread.join(5_000);
            assertFalse(thread.isAlive(), "a thread is still stuck inside the pool");
        }

        void stopAll() throws InterruptedException {
            started.forEach(Thread::interrupt);
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            for (Thread thread : started) {
                thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            }
        }

        /** Fails at once, before the test starts a thread, if threads from an earlier test are still stuck. */
        static void failIfEarlierThreadsAreStuck() {
            EVERY_THREAD.removeIf(thread -> !thread.isAlive());
            if (!EVERY_THREAD.isEmpty()) {
                fail("Threads from an earlier test are still stuck in the pool: does acquire end when interrupted?");
            }
        }
    }
}
