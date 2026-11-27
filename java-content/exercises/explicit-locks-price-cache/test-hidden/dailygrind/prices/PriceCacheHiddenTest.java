package dailygrind.prices;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("PriceCache, hidden cases")
class PriceCacheHiddenTest {
    private static final Map<String, Long> LIST = Map.of("latte", 450L, "mocha", 500L, "tea", 300L);
    private static final String TILL_THREAD = "price-cache-till";
    private static final String STUCK_THREAD = TILL_THREAD + "-stuck";

    /** Fails at once, starting no threads, if a till from an earlier test is still stuck. */
    @BeforeEach
    void noTillStillStuck() throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.MILLISECONDS.toNanos(500);
        for (Thread thread : Thread.getAllStackTraces().keySet()) {
            String name = thread.getName();
            if (name.equals(TILL_THREAD)) {
                thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            }
            if ((name.equals(TILL_THREAD) || name.equals(STUCK_THREAD)) && thread.isAlive()) {
                thread.setName(STUCK_THREAD);
                fail("A till from an earlier test is still stuck inside PriceCache, so this test starts"
                        + " no more tills. Fix the first failing test: does price() ask for the write"
                        + " lock while it still holds the read lock?");
            }
        }
    }

    @Test
    @DisplayName("rejects a negative price")
    void negativePrice() {
        PriceCache cache = new PriceCache(new CountingHeadOffice());

        assertThrows(IllegalArgumentException.class, () -> cache.reprice("latte", -1));
    }

    @Test
    @DisplayName("a drink repriced before anyone asked for it never reaches head office")
    void repriceBeforeFirstRequest() throws InterruptedException {
        CountingHeadOffice headOffice = new CountingHeadOffice();
        PriceCache cache = new PriceCache(headOffice);

        callWithin(() -> reprice(cache, "tea", 320));

        assertEquals(320, callWithin(() -> cache.price("tea")));
        assertEquals(0, headOffice.calls("tea"));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a reprice waits until the till that is reading has finished")
    void repriceWaitsForReaders() throws InterruptedException {
        PriceCache cache = new PriceCache(new CountingHeadOffice());
        callWithin(() -> cache.price("latte"));
        ReadWriteLock lock = lockOf(cache);

        TillThread manager;
        lock.readLock().lock(); // this test plays a till in the middle of reading
        try {
            manager = TillThread.start(() -> reprice(cache, "latte", 475), null);
            waitUntil(manager::settled, "the reprice should either finish or wait");
            assertFalse(
                    manager.finished(),
                    "reprice() changed a price while a till was still reading; take the write lock");
        } finally {
            lock.readLock().unlock();
        }

        manager.result();
        assertEquals(475, callWithin(() -> cache.price("latte")));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a till waits for its price while a reprice holds the write lock")
    void readerWaitsForWriter() throws InterruptedException {
        PriceCache cache = new PriceCache(new CountingHeadOffice());
        callWithin(() -> cache.price("latte"));
        ReadWriteLock lock = lockOf(cache);

        TillThread till;
        lock.writeLock().lock(); // this test plays the manager in the middle of a reprice
        try {
            till = TillThread.start(() -> cache.price("latte"), null);
            waitUntil(till::settled, "the till should either read the price or wait");
            assertFalse(
                    till.finished(),
                    "price() read while a reprice held the write lock; read under the read lock");
        } finally {
            lock.writeLock().unlock();
        }

        assertEquals(450, till.result());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("eight tills and the manager at once: nobody gets stuck and the last reprice wins")
    void busyMorning() throws InterruptedException {
        CountingHeadOffice headOffice = new CountingHeadOffice();
        PriceCache cache = new PriceCache(headOffice);
        CountDownLatch start = new CountDownLatch(1);
        List<TillThread> everyone = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            everyone.add(TillThread.start(() -> readMany(cache), start));
        }
        everyone.add(TillThread.start(() -> repriceMany(cache), start));

        start.countDown();
        for (TillThread thread : everyone) {
            thread.result();
        }

        assertEquals(599, callWithin(() -> cache.price("latte")));
        assertEquals(1, headOffice.calls("mocha"), "mocha should be loaded from head office once");
        assertEquals(1, headOffice.calls("tea"), "tea should be loaded from head office once");
    }

    private static long readMany(PriceCache cache) {
        long total = 0;
        for (int sale = 0; sale < 300; sale++) {
            total += cache.price("mocha") + cache.price("tea") + cache.price("latte");
        }
        return total;
    }

    private static long repriceMany(PriceCache cache) {
        for (long cents = 500; cents < 600; cents++) {
            cache.reprice("latte", cents);
        }
        return 599;
    }

    private static long reprice(PriceCache cache, String item, long cents) {
        cache.reprice(item, cents);
        return cents;
    }

    private static ReadWriteLock lockOf(PriceCache cache) {
        for (Field field : PriceCache.class.getDeclaredFields()) {
            if (ReadWriteLock.class.isAssignableFrom(field.getType())) {
                try {
                    field.setAccessible(true);
                    return (ReadWriteLock) field.get(cache);
                } catch (IllegalAccessException e) {
                    throw new AssertionError(e);
                }
            }
        }
        return fail("Guard the prices with a ReentrantReadWriteLock in a private final field of PriceCache");
    }

    private static long callWithin(Call call) throws InterruptedException {
        return TillThread.start(call, null).result();
    }

    private static void waitUntil(BooleanSupplier condition, String message)
            throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    /** One call to the cache, which may throw. */
    private interface Call {
        long run() throws Exception;
    }

    /** A till (or the manager) on its own daemon thread, making one call. */
    private static final class TillThread {
        private final Thread thread;
        private final AtomicReference<Long> result = new AtomicReference<>();
        private final AtomicReference<Throwable> problem = new AtomicReference<>();
        private volatile boolean asking;

        private TillThread(Call call, CountDownLatch start) {
            thread =
                    new Thread(
                            () -> {
                                try {
                                    if (start != null) {
                                        start.await();
                                    }
                                    asking = true;
                                    result.set(call.run());
                                } catch (Throwable t) {
                                    problem.set(t);
                                }
                            },
                            TILL_THREAD);
            thread.setDaemon(true);
        }

        static TillThread start(Call call, CountDownLatch start) {
            TillThread till = new TillThread(call, start);
            till.thread.start();
            return till;
        }

        boolean settled() {
            Thread.State state = thread.getState();
            boolean parked =
                    state == Thread.State.BLOCKED
                            || state == Thread.State.WAITING
                            || state == Thread.State.TIMED_WAITING;
            return finished() || (asking && parked);
        }

        boolean finished() {
            return thread.getState() == Thread.State.TERMINATED;
        }

        long result() throws InterruptedException {
            thread.join(2_000);
            if (thread.isAlive()) {
                thread.setName(STUCK_THREAD);
                fail("A thread is stuck. Is a lock taken and never released?");
            }
            if (problem.get() != null) {
                fail("A call threw " + problem.get());
            }
            return result.get();
        }
    }

    /** Head office with a fixed list, counting calls per drink. */
    private static final class CountingHeadOffice implements HeadOffice {
        private final Map<String, AtomicInteger> calls = new ConcurrentHashMap<>();

        @Override
        public long priceOf(String item) {
            calls.computeIfAbsent(item, key -> new AtomicInteger()).incrementAndGet();
            return LIST.get(item);
        }

        int calls(String item) {
            AtomicInteger count = calls.get(item);
            return count == null ? 0 : count.get();
        }
    }
}
