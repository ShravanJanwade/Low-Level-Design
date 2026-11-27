package multilevelcache.cache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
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
import multilevelcache.eviction.LruEviction;
import multilevelcache.store.BackingStore;
import multilevelcache.store.InMemoryStore;
import multilevelcache.write.WriteThrough;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

/** Each race holds one reader inside BackingStore.load, then checks what a second thread does meanwhile. */
@Timeout(10)
@DisplayName("MultiLevelCache with several threads, part 3")
class ConcurrencyTest {
    private static final int READERS = 8;
    private static final int READS_EACH = 200;
    private static final int KEYS = 10;

    private final Threads threads = new Threads();

    @BeforeEach
    void noThreadsLeftOver() {
        Threads.failIfEarlierThreadsAreStuck();
    }

    @AfterEach
    void stopThreads() throws InterruptedException {
        threads.stopAll();
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two threads that miss the same key load it from the store once")
    void oneLoadPerKey() throws InterruptedException {
        GatedStore store = new GatedStore(Map.of("latte", "$4.50"));
        MultiLevelCache<String, String> cache = cache(store);
        AtomicReference<Optional<String>> first = new AtomicReference<>();
        AtomicReference<Optional<String>> second = new AtomicReference<>();
        AtomicBoolean asking = new AtomicBoolean();
        store.armLoad("latte");
        Thread loader = threads.start(() -> first.set(cache.get("latte")));
        Thread late = null;
        try {
            store.awaitHeld(loader);
            Thread follower = threads.start(() -> {
                asking.set(true);
                second.set(cache.get("latte"));
            });
            late = follower;
            waitUntil(() -> (asking.get() && parked(follower)) || !follower.isAlive() || store.loadsOf("latte") > 1,
                    "the second reader should wait for the first one's load");
            assertEquals(1, store.loadsOf("latte"),
                    "a second thread loaded latte from the store while the first was still loading it");
        } finally {
            store.open();
        }

        threads.join(loader, late);
        assertEquals(List.of(), threads.problems());
        assertEquals(Optional.of("$4.50"), first.get());
        assertEquals(Optional.of("$4.50"), second.get());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a slow load of one key never holds up a read of another key")
    void otherKeysDoNotWait() throws InterruptedException {
        GatedStore store = new GatedStore(Map.of("latte", "$4.50", "mocha", "$5.00"));
        MultiLevelCache<String, String> cache = cache(store);
        cache.get("mocha");
        AtomicReference<Optional<String>> got = new AtomicReference<>();
        store.armLoad("latte");
        Thread loader = threads.start(() -> cache.get("latte"));
        try {
            store.awaitHeld(loader);
            Thread reader = threads.start(() -> got.set(cache.get("mocha")));
            assertFinishesWithoutWaitingFor(reader, loader);
        } finally {
            store.open();
        }

        threads.join(loader);
        assertEquals(List.of(), threads.problems());
        assertEquals(Optional.of("$5.00"), got.get());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a write during a slow load of the same key is never undone by the loaded value")
    void writeBeatsStaleLoad() throws InterruptedException {
        GatedStore store = new GatedStore(Map.of("latte", "$4.50"));
        MultiLevelCache<String, String> cache = cache(store);
        AtomicBoolean writing = new AtomicBoolean();
        store.armLoad("latte");
        Thread reader = threads.start(() -> cache.get("latte"));
        Thread writer = null;
        try {
            store.awaitHeld(reader);
            Thread putter = threads.start(() -> {
                writing.set(true);
                cache.put("latte", "$4.75");
            });
            writer = putter;
            waitUntil(() -> (writing.get() && parked(putter)) || !putter.isAlive(),
                    "the writer should either wait for the load of latte or finish");
        } finally {
            store.open();
        }

        threads.join(reader, writer);
        assertEquals(List.of(), threads.problems());
        assertEquals(Optional.of("$4.75"), cache.get("latte"),
                "the slow load put the old price back after the write: take the key's lock for loads and writes");
        assertEquals(Optional.of("$4.75"), store.peek("latte"));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("eight threads make two hundred reads each over ten keys: each key is loaded once, and every read is counted")
    void stress() throws InterruptedException {
        Map<String, String> catalog = new HashMap<>();
        for (int i = 0; i < KEYS; i++) {
            catalog.put("product-" + i, "$" + i);
        }
        InMemoryStore<String, String> store = new InMemoryStore<>(catalog);
        MultiLevelCache<String, String> cache = new MultiLevelCache<>(
                List.of(new CacheLayer<>("L1", 16, new LruEviction<>()), new CacheLayer<>("L2", 32, new LruEviction<>())),
                store, new WriteThrough<>());
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> readers = new ArrayList<>();
        for (int r = 0; r < READERS; r++) {
            int offset = r;
            readers.add(threads.start(() -> {
                start.await();
                for (int i = 0; i < READS_EACH; i++) {
                    String key = "product-" + ((i + offset) % KEYS);
                    if (!cache.get(key).equals(Optional.of(catalog.get(key)))) {
                        threads.problem(key + " read the wrong value");
                    }
                }
            }));
        }

        start.countDown();

        threads.join(readers.toArray(new Thread[0]));
        assertEquals(List.of(), threads.problems().stream().distinct().limit(3).toList());
        CacheStats stats = cache.stats();
        assertEquals(KEYS, store.loads(), "each key should be loaded from the store exactly once");
        assertEquals(READERS * READS_EACH, stats.requests(), "every read is one request");
        assertEquals(KEYS, stats.storeLoads());
        assertEquals(READERS * READS_EACH - KEYS, stats.hits(), "every read that did not load was a hit");
    }

    private static MultiLevelCache<String, String> cache(BackingStore<String, String> store) {
        return new MultiLevelCache<>(
                List.of(new CacheLayer<>("L1", 2, new LruEviction<>()), new CacheLayer<>("L2", 4, new LruEviction<>())),
                store, new WriteThrough<>());
    }

    /** Passes once the other thread finishes; fails if it waits for a lock the holder owns. */
    private static void assertFinishesWithoutWaitingFor(Thread other, Thread holder) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (other.isAlive()) {
            if (waitingForLockOf(other, holder)) {
                fail("a read of mocha waited for the slow load of latte: lock each key, not the whole cache");
            }
            if (System.nanoTime() > deadline) {
                fail("the read of mocha never finished");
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

    /** A store over a map. Once armed, its next load of one key reads the value, then waits at a gate. */
    static final class GatedStore implements BackingStore<String, String> {
        private final Map<String, String> data = new ConcurrentHashMap<>();
        private final Map<String, AtomicInteger> loads = new ConcurrentHashMap<>();
        private final AtomicReference<String> armedKey = new AtomicReference<>();
        private final CountDownLatch held = new CountDownLatch(1);
        private final CountDownLatch gate = new CountDownLatch(1);

        GatedStore(Map<String, String> initial) {
            data.putAll(initial);
        }

        @Override
        public Optional<String> load(String key) {
            loads.computeIfAbsent(key, unused -> new AtomicInteger()).incrementAndGet();
            String value = data.get(key); // read first, as a slow database answers with what it read
            if (armedKey.compareAndSet(key, null)) {
                held.countDown();
                try {
                    gate.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            return Optional.ofNullable(value);
        }

        @Override
        public void save(String key, String value) {
            data.put(key, value);
        }

        Optional<String> peek(String key) {
            return Optional.ofNullable(data.get(key));
        }

        int loadsOf(String key) {
            AtomicInteger count = loads.get(key);
            return count == null ? 0 : count.get();
        }

        void armLoad(String key) {
            armedKey.set(key);
        }

        /** Waits until the caller is held inside load; fails at once if it finished without loading. */
        void awaitHeld(Thread caller) throws InterruptedException {
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
            while (held.getCount() > 0) {
                if (!caller.isAlive() || System.nanoTime() > deadline) {
                    fail("the first reader never loaded the key from the store");
                }
                Thread.sleep(1);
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

        /** Waits up to five seconds in all; a thread still inside the cache fails the test. */
        void join(Thread... threads) throws InterruptedException {
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
            for (Thread thread : threads) {
                if (thread != null) {
                    thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
                    assertFalse(thread.isAlive(), "a thread is still stuck inside the cache");
                }
            }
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
                fail("Threads from an earlier test are still stuck in the cache: is a key's lock ever left held?");
            }
        }
    }
}
