package connectionpool.pool;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import connectionpool.db.Connection;
import connectionpool.db.ConnectionFactory;
import connectionpool.db.FakeDatabase;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

@Timeout(10)
@DisplayName("ConnectionPool size cap and timeouts, part 2, hidden cases")
class PoolLimitsHiddenTest {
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
    @DisplayName("rejects a size cap below one")
    void rejectsBadCap() {
        assertThrows(IllegalArgumentException.class, () -> new ConnectionPool(new FakeDatabase(), 0));
        assertThrows(IllegalArgumentException.class, () -> new ConnectionPool(new FakeDatabase(), -2));
    }

    @Test
    @DisplayName("a failed connect frees its slot, so the next acquire can still open a connection")
    void failedConnectFreesSlot() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(new FlakyFactory(), 1);

        assertThrows(IllegalStateException.class, pool::acquire);

        Connection handle = pool.acquire(1, TimeUnit.SECONDS);
        assertEquals("db-1 ran SELECT 1", handle.query("SELECT 1"));
        assertEquals(1, pool.inUseCount());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("callers waiting at the cap are served in the order they asked")
    void waitersServedInOrder() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(new FakeDatabase(), 1);
        Connection held = pool.acquire();
        Queue<String> served = new ConcurrentLinkedQueue<>();
        AtomicBoolean firstAsking = new AtomicBoolean();
        AtomicBoolean secondAsking = new AtomicBoolean();
        Thread first = threads.start(() -> {
            firstAsking.set(true);
            try (Connection connection = pool.acquire()) {
                served.add("first");
            }
        });
        waitUntil(() -> (firstAsking.get() && parked(first)) || !first.isAlive(), "the first caller should wait in acquire()");
        Thread second = threads.start(() -> {
            secondAsking.set(true);
            try (Connection connection = pool.acquire()) {
                served.add("second");
            }
        });
        waitUntil(() -> (secondAsking.get() && parked(second)) || !second.isAlive(), "the second caller should wait in acquire()");

        held.close();

        threads.join(List.of(first, second));
        assertEquals(List.of(), threads.problems());
        assertEquals(List.of("first", "second"), List.copyOf(served));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("an interrupted acquire throws InterruptedException and takes no slot")
    void interruptedAcquire() throws InterruptedException {
        ConnectionPool pool = new ConnectionPool(new FakeDatabase(), 1);
        Connection held = pool.acquire();
        AtomicBoolean asking = new AtomicBoolean();
        AtomicBoolean interrupted = new AtomicBoolean();
        Thread waiter = threads.start(() -> {
            asking.set(true);
            try {
                pool.acquire();
            } catch (InterruptedException e) {
                interrupted.set(true);
            }
        });
        waitUntil(() -> (asking.get() && parked(waiter)) || !waiter.isAlive(), "the caller should wait in acquire()");

        waiter.interrupt();
        threads.join(List.of(waiter));

        assertTrue(interrupted.get(), "acquire() should throw InterruptedException when interrupted while waiting");
        held.close();
        Connection next = pool.acquire(1, TimeUnit.SECONDS);
        assertEquals("db-1 ran SELECT 1", next.query("SELECT 1"));
    }

    private static boolean parked(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING || state == Thread.State.BLOCKED;
    }

    private static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    /** Fails its first connect, as a database that is briefly unreachable would, then works. */
    private static final class FlakyFactory implements ConnectionFactory {
        private final FakeDatabase database = new FakeDatabase();
        private final AtomicBoolean failedOnce = new AtomicBoolean();

        @Override
        public Connection connect() {
            if (failedOnce.compareAndSet(false, true)) {
                throw new IllegalStateException("the database did not answer");
            }
            return database.connect();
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

        static void failIfEarlierThreadsAreStuck() {
            EVERY_THREAD.removeIf(thread -> !thread.isAlive());
            if (!EVERY_THREAD.isEmpty()) {
                fail("Callers from an earlier test are still stuck in the pool: does acquire end when interrupted?");
            }
        }
    }
}
