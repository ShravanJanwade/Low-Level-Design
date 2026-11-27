package multilevelcache.cache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.util.ArrayList;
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
import java.util.concurrent.atomic.AtomicReference;
import multilevelcache.eviction.LruEviction;
import multilevelcache.store.BackingStore;
import multilevelcache.store.InMemoryStore;
import multilevelcache.write.WriteBack;
import multilevelcache.write.WriteThrough;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;

@Timeout(10)
@DisplayName("MultiLevelCache with several threads, part 3, hidden cases")
class ConcurrencyHiddenTest {
    private static final int WRITERS = 4;
    private static final int KEYS_EACH = 250;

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
    @DisplayName("a read the store cannot answer counts as a request and a store load")
    void missingKeyCounted() {
        InMemoryStore<String, String> store = new InMemoryStore<>(Map.of());
        MultiLevelCache<String, String> cache = cache(store, 2, 4);

        cache.get("flat white");

        CacheStats stats = cache.stats();
        assertEquals(1, stats.requests());
        assertEquals(1, stats.storeLoads());
        assertEquals(0, stats.hits());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("write-back puts from four threads are all saved by one flush")
    void concurrentWriteBack() throws InterruptedException {
        InMemoryStore<String, String> store = new InMemoryStore<>(Map.of());
        MultiLevelCache<String, String> cache = new MultiLevelCache<>(
                List.of(new CacheLayer<>("L1", 1024, new LruEviction<>()), new CacheLayer<>("L2", 2048, new LruEviction<>())),
                store, new WriteBack<>());
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> writers = new ArrayList<>();
        for (int w = 0; w < WRITERS; w++) {
            int writer = w;
            writers.add(threads.start(() -> {
                start.await();
                for (int i = 0; i < KEYS_EACH; i++) {
                    cache.put("w" + writer + "-" + i, "v" + i);
                }
            }));
        }

        start.countDown();
        threads.join(writers.toArray(new Thread[0]));
        cache.flush();

        assertEquals(List.of(), threads.problems());
        assertEquals(WRITERS * KEYS_EACH, store.saves(), "every pending write should be saved exactly once");
        for (int w = 0; w < WRITERS; w++) {
            for (int i = 0; i < KEYS_EACH; i++) {
                assertEquals(Optional.of("v" + i), store.peek("w" + w + "-" + i));
            }
        }
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a slow load of one key never holds up a write of another key")
    void writesOfOtherKeysDoNotWait() throws InterruptedException {
        GatedStore store = new GatedStore(Map.of("latte", "$4.50"));
        MultiLevelCache<String, String> cache = cache(store, 2, 4);
        store.armLoad("latte");
        Thread loader = threads.start(() -> cache.get("latte"));
        try {
            store.awaitHeld(loader);
            Thread writer = threads.start(() -> cache.put("mocha", "$5.25"));
            assertFinishesWithoutWaitingFor(writer, loader);
        } finally {
            store.open();
        }

        threads.join(loader);
        assertEquals(List.of(), threads.problems());
        assertEquals(Optional.of("$5.25"), cache.get("mocha"));
    }

    private static MultiLevelCache<String, String> cache(BackingStore<String, String> store, int l1, int l2) {
        return new MultiLevelCache<>(
                List.of(new CacheLayer<>("L1", l1, new LruEviction<>()), new CacheLayer<>("L2", l2, new LruEviction<>())),
                store, new WriteThrough<>());
    }

    private static void assertFinishesWithoutWaitingFor(Thread other, Thread holder) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (other.isAlive()) {
            if (waitingForLockOf(other, holder)) {
                fail("a write of mocha waited for the slow load of latte: lock each key, not the whole cache");
            }
            if (System.nanoTime() > deadline) {
                fail("the write of mocha never finished");
            }
            Thread.sleep(1);
        }
    }

    private static boolean waitingForLockOf(Thread waiter, Thread owner) {
        ThreadInfo info = ManagementFactory.getThreadMXBean().getThreadInfo(waiter.getId());
        return info != null && info.getLockInfo() != null && info.getLockOwnerId() == owner.getId();
    }

    /** A store over a map. Once armed, its next load of one key reads the value, then waits at a gate. */
    private static final class GatedStore implements BackingStore<String, String> {
        private final Map<String, String> data = new ConcurrentHashMap<>();
        private final AtomicReference<String> armedKey = new AtomicReference<>();
        private final CountDownLatch held = new CountDownLatch(1);
        private final CountDownLatch gate = new CountDownLatch(1);

        GatedStore(Map<String, String> initial) {
            data.putAll(initial);
        }

        @Override
        public Optional<String> load(String key) {
            String value = data.get(key);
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

        void armLoad(String key) {
            armedKey.set(key);
        }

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

        void join(Thread... threads) throws InterruptedException {
            long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
            for (Thread thread : threads) {
                thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
                assertFalse(thread.isAlive(), "a thread is still stuck inside the cache");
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
                fail("Threads from an earlier test are still stuck in the cache: is a key's lock ever left held?");
            }
        }
    }
}
