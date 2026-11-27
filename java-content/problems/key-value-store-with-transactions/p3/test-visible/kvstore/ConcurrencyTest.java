package kvstore;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.util.List;
import java.util.Optional;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

/**
 * Each race keeps one thread's transaction open, with a change made but not committed, while a
 * second thread uses the store. The tests check what the second thread sees and what survives once
 * the first transaction rolls back.
 */
@DisplayName("KeyValueStore with several threads")
class ConcurrencyTest {
    /** Every helper thread these tests have started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    @Tag("concurrency")
    @Test
    @DisplayName("a reader never sees another thread's uncommitted write")
    void noDirtyReads() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        OpenTransaction writer =
                OpenTransaction.start(store, () -> store.set("ana", "2"), problems);
        AtomicReference<Optional<String>> seen = new AtomicReference<>();
        Thread reader = null;
        try {
            writer.awaitOpened();
            reader = startDaemon(() -> seen.set(store.get("ana")), problems);
            awaitFinishedOrWaiting(reader, writer.thread());
        } finally {
            writer.rollBack();
            joinAll(writer.thread(), reader);
        }

        assertAllFinished(writer.thread(), reader);
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(
                Optional.of("1"),
                seen.get(),
                "the reader saw a write from a transaction that was rolled back");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a rollback never undoes another thread's write")
    void noLostUpdates() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        OpenTransaction writer =
                OpenTransaction.start(store, () -> store.set("ana", "2"), problems);
        Thread other = null;
        try {
            writer.awaitOpened();
            other = startDaemon(() -> store.set("ana", "3"), problems);
            awaitFinishedOrWaiting(other, writer.thread());
        } finally {
            writer.rollBack();
            joinAll(writer.thread(), other);
        }

        assertAllFinished(writer.thread(), other);
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(
                Optional.of("3"),
                store.get("ana"),
                "the other thread's write was lost when the open transaction rolled back");
    }

    /** A thread that opens a transaction, makes one change, and holds it open until told. */
    static final class OpenTransaction {
        private final CountDownLatch opened = new CountDownLatch(1);
        private final CountDownLatch finish = new CountDownLatch(1);
        private Thread thread;

        static OpenTransaction start(KeyValueStore store, Runnable change, Queue<String> problems) {
            OpenTransaction open = new OpenTransaction();
            open.thread =
                    startDaemon(
                            () -> {
                                store.begin();
                                change.run();
                                open.opened.countDown();
                                open.finish.await(5, TimeUnit.SECONDS);
                                store.rollback();
                            },
                            problems);
            return open;
        }

        Thread thread() {
            return thread;
        }

        void awaitOpened() throws InterruptedException {
            if (!opened.await(5, TimeUnit.SECONDS)) {
                fail("the first thread never opened its transaction");
            }
        }

        void rollBack() {
            finish.countDown();
        }
    }

    /**
     * Fails at once, starting no threads, if threads from an earlier run are still stuck, so a
     * stuck lock strands one run's threads instead of piling up more on every repeated run.
     */
    static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Threads from an earlier run are still stuck in the store:"
                    + " does every commit and rollback give back the lock?");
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

    /** Waits until the waiter has finished, or is waiting for a lock the holder owns. */
    static void awaitFinishedOrWaiting(Thread waiter, Thread holder) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (waiter.isAlive() && !waitingForLockOf(waiter, holder)) {
            if (System.nanoTime() > deadline) {
                fail("the second thread neither finished nor waited for the first one's lock");
            }
            Thread.sleep(1);
        }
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
                    "a thread is stuck in the store:"
                            + " does every commit and rollback give back the lock?");
        }
    }
}
