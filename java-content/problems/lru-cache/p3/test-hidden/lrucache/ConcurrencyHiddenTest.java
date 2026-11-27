package lrucache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

/**
 * More races of the same kind: a key's hashCode holds a first thread in the middle of an
 * operation, and a thread-safe cache makes a second thread wait for the first one's lock.
 */
@DisplayName("LruCache with several threads, hidden cases")
class ConcurrencyHiddenTest {
    /** Every helper thread these tests have started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    @Tag("concurrency")
    @Test
    @DisplayName("a put waits while another thread is in the middle of a get")
    void putWaitsForGet() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        LruCache<GateKey, Integer> cache = new LruCache<>(2);
        GateKey ana = new GateKey("ana");
        GateKey ben = new GateKey("ben");
        cache.put(ana, 1);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        ana.arm();
        Thread reader = startDaemon(() -> cache.get(ana), problems);
        Thread writer = null;
        try {
            ana.awaitHeld();
            writer = startDaemon(() -> cache.put(ben, 2), problems);
            assertWaitsFor(
                    writer,
                    reader,
                    "put(ben) ran while another thread was in the middle of get(ana):"
                            + " every method needs the same lock");
        } finally {
            ana.open();
            joinAll(reader, writer);
        }

        assertAllFinished(reader, writer);
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(List.of("ben", "ana"), names(cache.keys()));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("keys waits while another thread is in the middle of a put")
    void keysWaitsForPut() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        LruCache<GateKey, Integer> cache = new LruCache<>(2);
        GateKey ana = new GateKey("ana");
        GateKey ben = new GateKey("ben");
        cache.put(ana, 1);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        AtomicReference<List<GateKey>> seen = new AtomicReference<>();
        ben.arm();
        Thread writer = startDaemon(() -> cache.put(ben, 2), problems);
        Thread reader = null;
        try {
            ben.awaitHeld();
            reader = startDaemon(() -> seen.set(cache.keys()), problems);
            assertWaitsFor(
                    reader,
                    writer,
                    "keys() walked the list while another thread was in the middle of put(ben):"
                            + " reads need the lock too");
        } finally {
            ben.open();
            joinAll(writer, reader);
        }

        assertAllFinished(writer, reader);
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(List.of("ben", "ana"), names(seen.get()));
    }

    /** Fails at once, starting no threads, if threads from an earlier run are still stuck. */
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Threads from an earlier run are still stuck inside the cache:"
                    + " does every lock() have an unlock() in a finally block?");
        }
    }

    /** Work for a helper thread; anything it throws is recorded as a problem. */
    private interface Work {
        void run() throws Exception;
    }

    private static Thread startDaemon(Work work, Queue<String> problems) {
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
    private static void assertWaitsFor(Thread waiter, Thread holder, String message)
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

    /**
     * True while the waiter is blocked on a lock the owner holds, or on one no single thread owns,
     * such as a read-write lock held for reading.
     */
    private static boolean waitingForLockOf(Thread waiter, Thread owner) {
        ThreadInfo info = ManagementFactory.getThreadMXBean().getThreadInfo(waiter.getId());
        if (info == null || info.getLockInfo() == null) {
            return false;
        }
        return info.getLockOwnerId() == owner.getId() || info.getLockOwnerId() == -1;
    }

    /** Waits up to two seconds in all for the threads to end, so none outlives this run. */
    private static void joinAll(Thread... threads) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread thread : threads) {
            if (thread != null) {
                long left = TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime());
                thread.join(Math.max(1, left));
            }
        }
    }

    private static void assertAllFinished(Thread... threads) {
        for (Thread thread : threads) {
            assertFalse(
                    thread.isAlive(),
                    "a thread is stuck in the cache:"
                            + " does every lock() have an unlock() in a finally block?");
        }
    }

    private static List<String> names(List<GateKey> keys) {
        return keys.stream().map(GateKey::toString).toList();
    }

    /** A key whose hashCode, once armed, holds the calling thread until the test opens the gate. */
    private static final class GateKey {
        private final String name;
        private final AtomicBoolean armed = new AtomicBoolean();
        private final CountDownLatch held = new CountDownLatch(1);
        private final CountDownLatch gate = new CountDownLatch(1);

        GateKey(String name) {
            this.name = name;
        }

        void arm() {
            armed.set(true);
        }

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
