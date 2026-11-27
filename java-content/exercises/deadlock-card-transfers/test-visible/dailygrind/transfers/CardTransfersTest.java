package dailygrind.transfers;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.management.ManagementFactory;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("CardTransfers")
class CardTransfersTest {
    private static final FraudCheck ALLOW_ALL = (card, cents) -> true;

    /** Every transfer thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    @Test
    @DisplayName("a transfer moves credit from one card to the other")
    void transferMovesCredit() {
        GiftCard ana = new GiftCard(1, "Ana", 2_000);
        GiftCard ben = new GiftCard(2, "Ben", 2_000);

        new CardTransfers(ALLOW_ALL).transfer(ana, ben, 500);

        assertEquals(1_500, ana.balanceCents());
        assertEquals(2_500, ben.balanceCents());
    }

    @Test
    @DisplayName("a transfer the fraud check refuses is stopped and changes nothing")
    void refusedTransferChangesNothing() {
        GiftCard ana = new GiftCard(1, "Ana", 2_000);
        GiftCard ben = new GiftCard(2, "Ben", 2_000);
        CardTransfers transfers = new CardTransfers((card, cents) -> false);

        assertThrows(TransferRefusedException.class, () -> transfers.transfer(ana, ben, 500));
        assertEquals(2_000, ana.balanceCents());
        assertEquals(2_000, ben.balanceCents());
    }

    @Test
    @DisplayName("the fraud check runs while the paying card is locked")
    void checkRunsWithTheCardLocked() {
        GiftCard ana = new GiftCard(1, "Ana", 2_000);
        GiftCard ben = new GiftCard(2, "Ben", 2_000);
        AtomicBoolean locked = new AtomicBoolean();
        CardTransfers transfers =
                new CardTransfers(
                        (card, cents) -> {
                            locked.set(Thread.holdsLock(card));
                            return true;
                        });

        transfers.transfer(ben, ana, 500);

        assertTrue(locked.get(), "call fraudCheck.allows(from, cents) inside the paying card's lock");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("Ana and Ben send each other credit at the same moment, and both transfers finish")
    void crossingTransfersFinish() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GiftCard ana = new GiftCard(1, "Ana", 2_000);
        GiftCard ben = new GiftCard(2, "Ben", 2_000);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        GateCheck check = new GateCheck(problems);
        CardTransfers transfers = new CardTransfers(check);
        List<Thread> threads = new ArrayList<>();
        try {
            threads.add(startDaemon(() -> transfers.transfer(ana, ben, 500), problems));
            threads.add(startDaemon(() -> transfers.transfer(ben, ana, 300), problems));
            waitUntil(
                    () -> check.settled(threads),
                    "each transfer should reach the fraud check or wait for a card");
        } finally {
            check.open();
        }
        awaitFinished(threads);

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(1_800, ana.balanceCents());
        assertEquals(2_200, ben.balanceCents());
    }

    /** A fraud check that holds every transfer inside it until the test opens the gate. */
    static final class GateCheck implements FraudCheck {
        private final Set<Thread> arrived = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);
        private final Queue<String> problems;

        GateCheck(Queue<String> problems) {
            this.problems = problems;
        }

        @Override
        public boolean allows(GiftCard from, long cents) {
            if (!Thread.holdsLock(from)) {
                problems.add("the fraud check ran while " + from + " was not locked");
            }
            arrived.add(Thread.currentThread());
            try {
                gate.await(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            return true;
        }

        /** True once every transfer has reached the check, is waiting for a card, or has stopped. */
        boolean settled(List<Thread> threads) {
            return threads.stream()
                    .allMatch(
                            t -> arrived.contains(t) || t.getState() == Thread.State.BLOCKED || !t.isAlive());
        }

        void open() {
            gate.countDown();
        }
    }

    /**
     * Fails at once, starting no threads, if transfer threads from an earlier run are still stuck,
     * so a deadlock strands one run's threads instead of piling up more on every repeated run.
     */
    static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (STARTED.isEmpty()) {
            return;
        }
        if (deadlocked(List.copyOf(STARTED))) {
            fail("An earlier run deadlocked and its threads are still stuck: fix the lock order first");
        }
        fail("Transfer threads from an earlier run never finished and are still running: fix that first");
    }

    /** Waits for the threads to end, failing fast if the JVM sees them deadlocked. */
    static void awaitFinished(List<Thread> threads) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        while (threads.stream().anyMatch(Thread::isAlive)) {
            if (deadlocked(threads)) {
                fail(
                        "Deadlock: each transfer holds one card's lock and waits forever for another's."
                                + " Lock the two cards in the same order every time.");
            }
            if (System.nanoTime() > deadline) {
                fail("the transfers did not finish within two seconds");
            }
            Thread.sleep(1);
        }
    }

    static boolean deadlocked(List<Thread> threads) {
        long[] ids = ManagementFactory.getThreadMXBean().findDeadlockedThreads();
        if (ids == null) {
            return false;
        }
        for (long id : ids) {
            for (Thread thread : threads) {
                if (thread.getId() == id) {
                    return true;
                }
            }
        }
        return false;
    }

    /** A transfer for a helper thread; anything it throws is recorded as a problem. */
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

    static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }
}
