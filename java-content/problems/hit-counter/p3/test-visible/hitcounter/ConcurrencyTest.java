package hitcounter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.time.Instant;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

/**
 * A key's hashCode holds a first thread in the middle of a call, where a thread-safe counter holds its lock. The
 * test then starts a second thread and checks that it waits for that lock instead of running alongside.
 */
@DisplayName("KeyedHitCounter with several threads, part 3")
class ConcurrencyTest {
    /** Every helper thread these tests have started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));

    @Tag("concurrency")
    @Test
    @DisplayName("a count waits while another thread is in the middle of a hit")
    void countWaitsForHit() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        KeyedHitCounter<GateKey> counter = new KeyedHitCounter<>(clock);
        GateKey login = new GateKey("/login");
        GateKey search = new GateKey("/search");
        counter.hit(search);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        login.arm();
        Thread hitter = startDaemon(() -> counter.hit(login), problems);
        Thread reader = null;
        try {
            login.awaitHeld();
            reader = startDaemon(() -> counter.count(search), problems);
            assertWaitsFor(reader, hitter, "count(/search) ran while another thread was in the middle of hit(/login): every method needs the same lock");
        } finally {
            login.open();
            joinAll(hitter, reader);
        }

        assertAllFinished(hitter, reader);
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(1, counter.count(login));
        assertEquals(2, counter.total());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a hit waits while another thread is in the middle of a count")
    void hitWaitsForCount() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        KeyedHitCounter<GateKey> counter = new KeyedHitCounter<>(clock);
        GateKey login = new GateKey("/login");
        GateKey search = new GateKey("/search");
        counter.hit(login);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        login.arm();
        Thread reader = startDaemon(() -> counter.count(login), problems);
        Thread hitter = null;
        try {
            login.awaitHeld();
            hitter = startDaemon(() -> counter.hit(search), problems);
            assertWaitsFor(hitter, reader, "hit(/search) ran while another thread was in the middle of count(/login): reads need the lock too");
        } finally {
            login.open();
            joinAll(reader, hitter);
        }

        assertAllFinished(reader, hitter);
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(1, counter.count(search));
        assertEquals(2, counter.total());
    }

    /** Fails at once, starting no threads, if threads from an earlier run are still stuck. */
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Threads from an earlier run are still stuck inside the counter: is a lock never released?");
        }
    }

    private static Thread startDaemon(Runnable work, Queue<String> problems) {
        Thread thread = new Thread(() -> {
            try {
                work.run();
            } catch (RuntimeException e) {
                problems.add(e.toString());
            }
        });
        thread.setDaemon(true);
        STARTED.add(thread);
        thread.start();
        return thread;
    }

    /** Passes once the waiter waits for the holder's lock; fails if the waiter simply finishes. */
    private static void assertWaitsFor(Thread waiter, Thread holder, String message) throws InterruptedException {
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

    /** True while the waiter is blocked on a lock the holder owns, or on one no single thread owns, such as a read lock. */
    private static boolean waitingForLockOf(Thread waiter, Thread holder) {
        ThreadInfo info = ManagementFactory.getThreadMXBean().getThreadInfo(waiter.getId());
        if (info == null || info.getLockInfo() == null) {
            return false;
        }
        return info.getLockOwnerId() == holder.getId() || info.getLockOwnerId() == -1;
    }

    /** Waits up to two seconds in all for the threads to end, so none outlives this run. */
    private static void joinAll(Thread... threads) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        for (Thread thread : threads) {
            if (thread != null) {
                thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            }
        }
    }

    private static void assertAllFinished(Thread... threads) {
        for (Thread thread : threads) {
            assertFalse(thread.isAlive(), "a thread is stuck in the counter: is a lock never released?");
        }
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
                fail("the first thread never looked " + name + " up in the counter");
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
