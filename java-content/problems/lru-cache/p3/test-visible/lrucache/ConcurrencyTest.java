package lrucache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.time.Clock;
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
import java.util.concurrent.locks.LockSupport;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

/**
 * Each race holds a first thread in the middle of an operation, inside the cache, because a key's
 * hashCode waits at a gate. A thread-safe cache makes a second thread wait for the first one's
 * lock; a cache without a lock lets the second thread run straight through.
 */
@DisplayName("LruCache with several threads")
class ConcurrencyTest {
    /** Every helper thread these tests have started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    @Tag("concurrency")
    @Test
    @DisplayName("a get waits while another thread is in the middle of a put")
    void getWaitsForPut() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        LruCache<GateKey, Integer> cache = new LruCache<>(2);
        GateKey ana = new GateKey("ana");
        GateKey ben = new GateKey("ben");
        cache.put(ana, 1);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        ben.arm();
        Thread writer = startDaemon(() -> cache.put(ben, 2), problems);
        Thread reader = null;
        try {
            ben.awaitHeld();
            reader = startDaemon(() -> cache.get(ana), problems);
            assertWaitsFor(
                    reader,
                    writer,
                    "get(ana) ran while another thread was in the middle of put(ben):"
                            + " get needs the same lock as put");
        } finally {
            ben.open();
            joinAll(writer, reader);
        }

        assertAllFinished(writer, reader);
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(List.of("ana", "ben"), names(cache.keys()));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two gets take turns, because each get moves its entry to the front")
    void getsTakeTurns() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        LruCache<GateKey, Integer> cache = new LruCache<>(2);
        GateKey ana = new GateKey("ana");
        GateKey ben = new GateKey("ben");
        cache.put(ana, 1);
        cache.put(ben, 2);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        ana.arm();
        Thread first = startDaemon(() -> cache.get(ana), problems);
        Thread second = null;
        try {
            ana.awaitHeld();
            second = startDaemon(() -> cache.get(ben), problems);
            assertWaitsFor(
                    second,
                    first,
                    "two gets ran at once, but each one moves a node in the list:"
                            + " a get needs the lock to itself, not a shared read lock");
        } finally {
            ana.open();
            joinAll(first, second);
        }

        assertAllFinished(first, second);
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(List.of("ben", "ana"), names(cache.keys()));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("the listener runs after the cache has released its lock")
    void listenerRunsAfterTheLockIsReleased() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        List<Thread> probes = new CopyOnWriteArrayList<>();
        AtomicReference<LruCache<String, Integer>> shared = new AtomicReference<>();
        EvictionListener<String, Integer> listener =
                (key, value, cause) -> {
                    Thread probe = startDaemon(() -> shared.get().size(), problems);
                    probes.add(probe);
                    if (waitsForLockOf(probe, Thread.currentThread())) {
                        problems.add("the listener ran while the cache still held its lock,"
                                + " so size() on another thread had to wait");
                    }
                };
        LruCache<String, Integer> cache = new LruCache<>(1, Clock.systemUTC(), listener);
        shared.set(cache);
        cache.put("ana", 1);

        try {
            cache.put("ben", 2);
        } finally {
            joinAll(probes.toArray(Thread[]::new));
        }

        assertAllFinished(probes.toArray(Thread[]::new));
        assertEquals(1, probes.size(), "putting ben into a full cache evicts ana once");
        assertEquals(List.of(), List.copyOf(problems));
    }

    /**
     * Fails at once, starting no threads, if threads from an earlier run are still stuck, so a
     * stuck lock strands one run's threads instead of piling up more on every repeated run.
     */
    static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Threads from an earlier run are still stuck inside the cache:"
                    + " does every lock() have an unlock() in a finally block?");
        }
    }

    /** Work for a helper thread; anything it throws is recorded as a problem. */
    interface Work {
        void run() throws Exception;
    }

    static Thread startDaemon(Work work, Queue<String> problems) {
        Thread thread =
                new Thread(
                        () -> {
                            try {
                                work.run();
                            } catch (Exception e) {
                                problems.add(e.toString());
                            }
                        });
        thread.setDaemon(true);
        STARTED.add(thread);
        thread.start();
        return thread;
    }

    /** Passes once the waiter waits for the holder's lock; fails if the waiter just finishes. */
    static void assertWaitsFor(Thread waiter, Thread holder, String message)
            throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!waitingForLockOf(waiter, holder)) {
            if (!waiter.isAlive()) {
                fail(message);
            }
            if (System.nanoTime() > deadline) {
                fail("the second thread neither finished nor waited for the first thread's lock");
            }
            Thread.sleep(1);
        }
    }

    /** True if the probe waits for a lock the owner holds; false once the probe finishes. */
    static boolean waitsForLockOf(Thread probe, Thread owner) {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (probe.isAlive() && System.nanoTime() < deadline) {
            if (waitingForLockOf(probe, owner)) {
                return true;
            }
            LockSupport.parkNanos(TimeUnit.MILLISECONDS.toNanos(1));
        }
        return probe.isAlive();
    }

    /**
     * True while the waiter is blocked on a lock the owner holds, or on one no single thread owns,
     * such as a read-write lock held for reading.
     */
    static boolean waitingForLockOf(Thread waiter, Thread owner) {
        ThreadInfo info = ManagementFactory.getThreadMXBean().getThreadInfo(waiter.getId());
        if (info == null || info.getLockInfo() == null) {
            return false;
        }
        return info.getLockOwnerId() == owner.getId() || info.getLockOwnerId() == -1;
    }

    /** Waits up to two seconds in all for the threads to end, so none outlives this run. */
    static void joinAll(Thread... threads) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread thread : threads) {
            if (thread != null) {
                long left = TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime());
                thread.join(Math.max(1, left));
            }
        }
    }

    static void assertAllFinished(Thread... threads) {
        for (Thread thread : threads) {
            assertFalse(
                    thread.isAlive(),
                    "a thread is stuck in the cache:"
                            + " does every lock() have an unlock() in a finally block?");
        }
    }

    static List<String> names(List<GateKey> keys) {
        return keys.stream().map(GateKey::toString).toList();
    }

    /** A key whose hashCode, once armed, holds the calling thread until the test opens the gate. */
    static final class GateKey {
        private final String name;
        private final AtomicBoolean armed = new AtomicBoolean();
        private final CountDownLatch held = new CountDownLatch(1);
        private final CountDownLatch gate = new CountDownLatch(1);

        GateKey(String name) {
            this.name = name;
        }

        /** The next call to hashCode, from any thread, waits at the gate. */
        void arm() {
            armed.set(true);
        }

        /** Waits until a thread is held at the gate, in the middle of a cache operation. */
        void awaitHeld() throws InterruptedException {
            if (!held.await(5, TimeUnit.SECONDS)) {
                fail("the first thread never looked " + name + " up in the cache");
            }
        }

        void open() {
            gate.countDown();
        }

        @Override
        public int hashCode() {
            if (armed.compareAndSet(true, false)) {
                held.countDown();
                try {
                    gate.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            return name.hashCode();
        }

        @Override
        public boolean equals(Object other) {
            return other instanceof GateKey key && key.name.equals(name);
        }

        @Override
        public String toString() {
            return name;
        }
    }
}
