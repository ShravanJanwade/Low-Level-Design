package dailygrind.prices;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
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

@DisplayName("PriceCache")
class PriceCacheTest {
    static final Map<String, Long> LIST = Map.of("latte", 450L, "mocha", 500L, "tea", 300L);
    static final String TILL_THREAD = "price-cache-till";
    static final String STUCK_THREAD = TILL_THREAD + "-stuck";
    private static final int TILLS = 6;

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
    @DisplayName("the second request for a drink comes from the cache, not from head office")
    void secondRequestIsCached() throws InterruptedException {
        CountingHeadOffice headOffice = new CountingHeadOffice();
        PriceCache cache = new PriceCache(headOffice);

        long first = callWithin(() -> cache.price("latte"));
        long second = callWithin(() -> cache.price("latte"));

        assertEquals(450, first);
        assertEquals(450, second);
        assertEquals(1, headOffice.calls("latte"));
    }

    @Test
    @DisplayName("a reprice changes the price every till sees")
    void repriceReachesEveryTill() throws InterruptedException {
        PriceCache cache = new PriceCache(new CountingHeadOffice());
        callWithin(() -> cache.price("latte"));

        callWithin(() -> reprice(cache, "latte", 475));

        assertEquals(475, callWithin(() -> cache.price("latte")));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a till can read a cached price while another till is reading")
    void readersShare() throws InterruptedException {
        PriceCache cache = new PriceCache(new CountingHeadOffice());
        callWithin(() -> cache.price("latte"));
        ReadWriteLock lock = lockOf(cache);

        TillThread till;
        lock.readLock().lock(); // this test plays a till that is in the middle of reading
        try {
            till = TillThread.start(() -> cache.price("latte"), null);
            waitUntil(till::settled, "the second till should either read the price or wait");
            assertTrue(
                    till.finished(),
                    "price() waited while another till was only reading; read under the read lock");
        } finally {
            lock.readLock().unlock();
        }

        assertEquals(450, till.result());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("six tills asking for a new drink at once make one call to head office")
    void oneCallForManyTills() throws InterruptedException {
        warmUp();
        SlowHeadOffice headOffice = new SlowHeadOffice();
        PriceCache cache = new PriceCache(headOffice);
        CountDownLatch start = new CountDownLatch(1);
        List<TillThread> tills = new ArrayList<>();
        for (int i = 0; i < TILLS; i++) {
            tills.add(TillThread.start(() -> cache.price("latte"), start));
        }

        start.countDown();
        try {
            waitUntil(
                    () -> tills.stream().allMatch(TillThread::settled),
                    "every till should be waiting, either for head office or for the cache");
        } finally {
            headOffice.answer();
        }
        for (TillThread till : tills) {
            assertEquals(450, till.result());
        }

        assertEquals(1, headOffice.calls(), "a drink that several tills miss at once is loaded once");
    }

    static long reprice(PriceCache cache, String item, long cents) {
        cache.reprice(item, cents);
        return cents;
    }

    /** Runs every lock path once, so no till is still loading classes when the test watches it. */
    static void warmUp() throws InterruptedException {
        PriceCache cache = new PriceCache(new CountingHeadOffice());
        callWithin(() -> cache.price("tea"));
        callWithin(() -> reprice(cache, "tea", 310));
    }

    /** The cache's read-write lock, so a test can play a till that holds it. */
    static ReadWriteLock lockOf(PriceCache cache) {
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

    /** Makes one call on its own thread and fails, rather than hangs, if it never returns. */
    static long callWithin(Call call) throws InterruptedException {
        return TillThread.start(call, null).result();
    }

    static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }

    /** One call to the cache, which may throw. */
    interface Call {
        long run() throws Exception;
    }

    /** A till on its own daemon thread, making one call. */
    static final class TillThread {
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

        /** True once the call has returned, or the till is parked waiting inside it. */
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
                fail("A till is stuck. Does price() ask for the write lock while it still holds the read lock?");
            }
            if (problem.get() != null) {
                fail("A till's call threw " + problem.get());
            }
            return result.get();
        }
    }

    /** Head office with a fixed list, counting calls per drink. */
    static final class CountingHeadOffice implements HeadOffice {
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

    /** Head office on a slow day: each call waits until the test lets it answer. */
    static final class SlowHeadOffice implements HeadOffice {
        private final CountDownLatch answer = new CountDownLatch(1);
        private final AtomicInteger calls = new AtomicInteger();

        @Override
        public long priceOf(String item) {
            calls.incrementAndGet();
            try {
                if (!answer.await(2, TimeUnit.SECONDS)) {
                    throw new IllegalStateException("head office was never allowed to answer");
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new IllegalStateException(e);
            }
            return LIST.get(item);
        }

        void answer() {
            answer.countDown();
        }

        int calls() {
            return calls.get();
        }
    }
}
