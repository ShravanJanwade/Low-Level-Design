package connectionpool.pool;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import connectionpool.db.Connection;
import connectionpool.db.ConnectionFactory;
import connectionpool.db.FakeDatabase;
import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

/** The races hold one caller inside ConnectionFactory.connect, then check what a second caller does meanwhile. */
@Timeout(10)
@DisplayName("ConnectionPool size cap and timeouts, part 2")
class PoolLimitsTest {
    private static final int CALLERS = 8;
    private static final int LEASES_EACH = 200;

    private final Threads threads = new Threads();

    @BeforeEach
    void noThreadsLeftOver() {
        Threads.failIfEarlierThreadsAreStuck();
    }

    @AfterEach
    void stopThreads() throws InterruptedException {
        threads.stopAll();
    }

    @Test
    @DisplayName("acquire with a timeout throws PoolTimeoutException when every connection stays in use")
    void timedAcquireGivesUp() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(new FakeDatabase(), 1);
        pool.acquire();

        assertThrows(PoolTimeoutException.class, () -> pool.acquire(20, TimeUnit.MILLISECONDS));
        assertEquals(1, pool.inUseCount());
    }

    @Test
    @DisplayName("acquire with a timeout lends an idle connection at once")
    void timedAcquireWithRoom() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(new FakeDatabase(), 1);
        pool.acquire().close();

        Connection handle = pool.acquire(5, TimeUnit.SECONDS);

        assertEquals("db-1 ran SELECT 1", handle.query("SELECT 1"));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a caller waiting at the cap gets the connection another caller closes")
    void waiterGetsReturnedConnection() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(new FakeDatabase(), 1);
        Connection held = pool.acquire();
        AtomicBoolean asking = new AtomicBoolean();
        AtomicReference<String> waiterRan = new AtomicReference<>();
        Thread waiter = threads.start(() -> {
            asking.set(true);
            try (Connection connection = pool.acquire()) {
                waiterRan.set(connection.query("SELECT 1"));
            }
        });
        waitUntil(() -> (asking.get() && parked(waiter)) || !waiter.isAlive(),
                "the second caller should wait inside acquire() while the only connection is lent");
        assertEquals(null, waiterRan.get(), "acquire() lent a connection beyond the cap");

        held.close();

        threads.join(waiter);
        assertEquals(List.of(), threads.problems());
        assertEquals("db-1 ran SELECT 1", waiterRan.get());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two callers at a cap of one never open a second connection")
    void capHoldsWhileConnecting() throws InterruptedException {
        GatedFactory factory = new GatedFactory();
        ConnectionPool pool = new ConnectionPool(factory, 1);
        AtomicReference<Connection> firstGot = new AtomicReference<>();
        AtomicReference<String> secondRan = new AtomicReference<>();
        AtomicBoolean asking = new AtomicBoolean();
        factory.arm();
        Thread first = threads.start(() -> firstGot.set(pool.acquire()));
        Thread second = null;
        try {
            factory.awaitHeld();
            Thread late = threads.start(() -> {
                asking.set(true);
                try (Connection connection = pool.acquire(5, TimeUnit.SECONDS)) {
                    secondRan.set(connection.query("SELECT 1"));
                }
            });
            second = late;
            waitUntil(() -> (asking.get() && parked(late)) || !late.isAlive() || factory.started() > 1,
                    "the second caller should wait for a free slot while the first is connecting");
            assertEquals(1, factory.started(),
                    "a second connection was opened while the first was still connecting, though the cap is one");
        } finally {
            factory.open();
        }

        threads.join(first);
        firstGot.get().close();
        threads.join(second);
        assertEquals(List.of(), threads.problems());
        assertEquals("db-1 ran SELECT 1", secondRan.get());
        assertEquals(1, factory.started());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("giving a connection back never waits for another caller's slow connect")
    void giveBackDuringConnect() throws InterruptedException {
        GatedFactory factory = new GatedFactory();
        ConnectionPool pool = new ConnectionPool(factory, 2);
        Connection held = pool.acquire();
        factory.arm();
        Thread opener = threads.start(pool::acquire);
        Thread giver = null;
        try {
            factory.awaitHeld();
            giver = threads.start(held::close);
            assertFinishesWithoutWaitingFor(giver, opener);
        } finally {
            factory.open();
        }

        threads.join(opener);
        assertEquals(List.of(), threads.problems());
        assertEquals(1, pool.idleCount());
        assertEquals(1, pool.inUseCount());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("eight callers take two hundred leases each from a pool of three: never more than three connections, none lent twice at once")
    void stress() throws InterruptedException {
        FakeDatabase database = new FakeDatabase();
        ConnectionPool pool = new ConnectionPool(database, 3);
        Set<String> lent = ConcurrentHashMap.newKeySet();
        AtomicInteger out = new AtomicInteger();
        AtomicInteger mostOut = new AtomicInteger();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> callers = new ArrayList<>();
        for (int i = 0; i < CALLERS; i++) {
            callers.add(threads.start(() -> {
                start.await();
                for (int lease = 0; lease < LEASES_EACH; lease++) {
                    try (Connection connection = pool.acquire()) {
                        String id = connection.query("SELECT 1").split(" ")[0];
                        mostOut.accumulateAndGet(out.incrementAndGet(), Math::max);
                        if (!lent.add(id)) {
                            threads.problem(id + " was lent to two callers at once");
                        }
                        Thread.yield();
                        lent.remove(id);
                        out.decrementAndGet();
                    }
                }
            }));
        }

        start.countDown();

        threads.join(callers);
        assertEquals(List.of(), threads.problems().stream().distinct().limit(3).toList());
        assertTrue(mostOut.get() <= 3, mostOut.get() + " connections were lent at once; the cap is 3");
        assertTrue(database.connections().size() <= 3, database.connections().size() + " connections were opened");
        assertEquals(0, pool.inUseCount());
        assertEquals(database.connections().size(), pool.idleCount());
    }

    /** Passes once the other thread finishes; fails if it waits for a lock the holder owns. */
    private static void assertFinishesWithoutWaitingFor(Thread other, Thread holder) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (other.isAlive()) {
            if (waitingForLockOf(other, holder)) {
                fail("giving a connection back waited for another caller's connect: open connections outside the lock");
            }
            if (System.nanoTime() > deadline) {
                fail("giving a connection back never finished");
            }
            Thread.sleep(1);
        }
    }

    private static boolean waitingForLockOf(Thread waiter, Thread owner) {
        ThreadInfo info = ManagementFactory.getThreadMXBean().getThreadInfo(waiter.getId());
        return info != null && info.getLockInfo() != null && info.getLockOwnerId() == owner.getId();
    }

    static boolean parked(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING || state == Thread.State.BLOCKED;
    }

    static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    /** Opens FakeDatabase connections, but the first connect after arm() waits at a gate until the test opens it. */
    static final class GatedFactory implements ConnectionFactory {
        private final FakeDatabase database = new FakeDatabase();
        private final AtomicInteger started = new AtomicInteger();
        private final AtomicBoolean armed = new AtomicBoolean();
        private final CountDownLatch held = new CountDownLatch(1);
        private final CountDownLatch gate = new CountDownLatch(1);

        @Override
        public Connection connect() {
            started.incrementAndGet();
            if (armed.compareAndSet(true, false)) {
                held.countDown();
                try {
                    gate.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            return database.connect();
        }

        int started() {
            return started.get();
        }

        void arm() {
            armed.set(true);
        }

        void awaitHeld() throws InterruptedException {
            if (!held.await(5, TimeUnit.SECONDS)) {
                fail("the first caller never started to open a connection");
            }
        }

        void open() {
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

        void problem(String problem) {
            problems.add(problem);
        }

        List<String> problems() {
            return List.copyOf(problems);
        }

        void join(Thread thread) throws InterruptedException {
            join(List.of(thread));
        }

        /** Waits up to five seconds in all; a caller still inside the pool fails the test. */
        void join(List<Thread> threads) throws InterruptedException {
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
            for (Thread thread : threads) {
                thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
                assertFalse(thread.isAlive(), "a caller is still stuck inside the pool: was its permit ever released?");
            }
        }

        void stopAll() throws InterruptedException {
            started.forEach(Thread::interrupt);
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
            for (Thread thread : started) {
                thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            }
        }

        /** Fails at once, before the test starts a thread, if callers from an earlier test are still stuck. */
        static void failIfEarlierThreadsAreStuck() {
            EVERY_THREAD.removeIf(thread -> !thread.isAlive());
            if (!EVERY_THREAD.isEmpty()) {
                fail("Callers from an earlier test are still stuck in the pool: does acquire end when interrupted?");
            }
        }
    }
}
