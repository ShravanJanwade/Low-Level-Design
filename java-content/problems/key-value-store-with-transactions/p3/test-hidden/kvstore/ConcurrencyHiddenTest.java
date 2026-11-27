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
import java.util.concurrent.atomic.AtomicBoolean;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

/** More races of the same kind: one thread's transaction stays open while another thread works. */
@DisplayName("KeyValueStore with several threads, hidden cases")
class ConcurrencyHiddenTest {
    /** Every helper thread these tests have started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    @Tag("concurrency")
    @Test
    @DisplayName("one thread's rollback never undoes another thread's committed transaction")
    void transactionsNeverNestAcrossThreads() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        CountDownLatch opened = new CountDownLatch(1);
        CountDownLatch finish = new CountDownLatch(1);
        Thread writer = holdOpenThenRollBack(store, opened, finish, problems);
        Thread other = null;
        try {
            awaitOpened(opened);
            other =
                    startDaemon(
                            () -> {
                                store.begin();
                                store.set("cy", "9");
                                store.commit();
                            },
                            problems);
            awaitFinishedOrWaiting(other, writer);
        } finally {
            finish.countDown();
            joinAll(writer, other);
        }

        assertAllFinished(writer, other);
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(
                Optional.of("9"),
                store.get("cy"),
                "the other thread's transaction was folded into the open one,"
                        + " and rolled back with it");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a rollback never brings back a key another thread deleted")
    void rollbackNeverRestoresAnotherThreadsDelete() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        CountDownLatch opened = new CountDownLatch(1);
        CountDownLatch finish = new CountDownLatch(1);
        Thread writer = holdOpenThenRollBack(store, opened, finish, problems);
        AtomicBoolean deleted = new AtomicBoolean();
        Thread other = null;
        try {
            awaitOpened(opened);
            other = startDaemon(() -> deleted.set(store.delete("ana")), problems);
            awaitFinishedOrWaiting(other, writer);
        } finally {
            finish.countDown();
            joinAll(writer, other);
        }

        assertAllFinished(writer, other);
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(true, deleted.get(), "ana had a value, so the delete should succeed");
        assertEquals(Optional.empty(), store.get("ana"), "the rollback brought back a deleted key");
    }

    /** Opens a transaction that sets ana to 2, holds it open until told, then rolls it back. */
    private static Thread holdOpenThenRollBack(
            KeyValueStore store,
            CountDownLatch opened,
            CountDownLatch finish,
            Queue<String> problems) {
        return startDaemon(
                () -> {
                    store.begin();
                    store.set("ana", "2");
                    opened.countDown();
                    finish.await(5, TimeUnit.SECONDS);
                    store.rollback();
                },
                problems);
    }

    private static void awaitOpened(CountDownLatch opened) throws InterruptedException {
        if (!opened.await(5, TimeUnit.SECONDS)) {
            fail("the first thread never opened its transaction");
        }
    }

    /** Fails at once, starting no threads, if threads from an earlier run are still stuck. */
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Threads from an earlier run are still stuck in the store:"
                    + " does every commit and rollback give back the lock?");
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

    /** Waits until the waiter has finished, or is waiting for a lock the holder owns. */
    private static void awaitFinishedOrWaiting(Thread waiter, Thread holder)
            throws InterruptedException {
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
                    "a thread is stuck in the store:"
                            + " does every commit and rollback give back the lock?");
        }
    }
}
