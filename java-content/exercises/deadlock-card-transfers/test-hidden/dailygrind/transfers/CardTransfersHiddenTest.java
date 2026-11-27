package dailygrind.transfers;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.management.ManagementFactory;
import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.Random;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;
import java.util.function.Predicate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("CardTransfers, hidden cases")
class CardTransfersHiddenTest {
    private static final FraudCheck ALLOW_ALL = (card, cents) -> true;

    /** Every transfer thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    @Test
    @DisplayName("rejects a transfer from a card to itself")
    void rejectsSelfTransfer() {
        GiftCard ana = new GiftCard(1, "Ana", 2_000);

        assertThrows(IllegalArgumentException.class, () -> new CardTransfers(ALLOW_ALL).transfer(ana, ana, 500));
    }

    @Test
    @DisplayName("rejects a transfer of zero or fewer cents")
    void rejectsNonPositiveAmounts() {
        GiftCard ana = new GiftCard(1, "Ana", 2_000);
        GiftCard ben = new GiftCard(2, "Ben", 2_000);
        CardTransfers transfers = new CardTransfers(ALLOW_ALL);

        assertThrows(IllegalArgumentException.class, () -> transfers.transfer(ana, ben, 0));
        assertThrows(IllegalArgumentException.class, () -> transfers.transfer(ana, ben, -100));
    }

    @Test
    @DisplayName("refuses a transfer larger than the paying card's balance, and changes nothing")
    void refusesTooLarge() {
        GiftCard ana = new GiftCard(1, "Ana", 300);
        GiftCard ben = new GiftCard(2, "Ben", 2_000);

        assertThrows(TransferRefusedException.class, () -> new CardTransfers(ALLOW_ALL).transfer(ana, ben, 500));
        assertEquals(300, ana.balanceCents());
        assertEquals(2_000, ben.balanceCents());
    }

    @Test
    @DisplayName("three friends send credit around a circle at the same moment, and every transfer finishes")
    void circleOfThreeFinishes() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GiftCard ana = new GiftCard(1, "Ana", 2_000);
        GiftCard ben = new GiftCard(2, "Ben", 2_000);
        GiftCard cy = new GiftCard(3, "Cy", 2_000);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        GateCheck check = new GateCheck(problems, card -> true);
        CardTransfers transfers = new CardTransfers(check);
        List<Thread> threads = new ArrayList<>();
        try {
            threads.add(startDaemon(() -> transfers.transfer(ana, ben, 100), problems));
            threads.add(startDaemon(() -> transfers.transfer(ben, cy, 200), problems));
            threads.add(startDaemon(() -> transfers.transfer(cy, ana, 300), problems));
            waitUntil(
                    () -> check.settled(threads),
                    "each transfer should reach the fraud check or wait for a card");
        } finally {
            check.open();
        }
        awaitFinished(threads);

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(2_200, ana.balanceCents());
        assertEquals(1_900, ben.balanceCents());
        assertEquals(1_900, cy.balanceCents());
    }

    @Test
    @DisplayName("transfers between unrelated cards do not wait for each other")
    void unrelatedTransfersDoNotWait() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GiftCard ana = new GiftCard(1, "Ana", 2_000);
        GiftCard ben = new GiftCard(2, "Ben", 2_000);
        GiftCard cy = new GiftCard(3, "Cy", 2_000);
        GiftCard dee = new GiftCard(4, "Dee", 2_000);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        GateCheck check = new GateCheck(problems, card -> card == ana);
        CardTransfers transfers = new CardTransfers(check);
        List<Thread> threads = new ArrayList<>();
        boolean quickFinished;
        try {
            Thread slow = startDaemon(() -> transfers.transfer(ana, ben, 500), problems);
            threads.add(slow);
            waitUntil(() -> check.arrived(slow), "Ana's transfer should reach the fraud check");
            Thread quick = startDaemon(() -> transfers.transfer(cy, dee, 300), problems);
            threads.add(quick);
            quick.join(2_000);
            quickFinished = !quick.isAlive();
        } finally {
            check.open();
        }
        awaitFinished(threads);

        assertEquals(List.of(), List.copyOf(problems));
        assertTrue(quickFinished, "Cy's transfer to Dee waited for Ana's, though they share no card");
        assertEquals(1_700, cy.balanceCents());
        assertEquals(2_300, dee.balanceCents());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("four threads making random transfers among four cards never lose a cent")
    void randomTransfersKeepTheTotal() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        List<GiftCard> cards =
                List.of(
                        new GiftCard(1, "Ana", 10_000),
                        new GiftCard(2, "Ben", 10_000),
                        new GiftCard(3, "Cy", 10_000),
                        new GiftCard(4, "Dee", 10_000));
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        CardTransfers transfers =
                new CardTransfers(
                        (card, cents) -> {
                            if (!Thread.holdsLock(card)) {
                                problems.add("the fraud check ran while " + card + " was not locked");
                            }
                            return true;
                        });
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> threads = new ArrayList<>();
        for (int seed = 0; seed < 4; seed++) {
            Random random = new Random(seed);
            threads.add(
                    startDaemon(
                            () -> {
                                start.await();
                                for (int i = 0; i < 300; i++) {
                                    sendRandomly(transfers, cards, random);
                                }
                            },
                            problems));
        }

        start.countDown();
        awaitFinished(threads);

        assertEquals(List.of(), problems.stream().distinct().limit(3).toList());
        assertEquals(40_000, cards.stream().mapToLong(GiftCard::balanceCents).sum());
    }

    private static void sendRandomly(CardTransfers transfers, List<GiftCard> cards, Random random) {
        GiftCard from = cards.get(random.nextInt(cards.size()));
        GiftCard to = cards.get(random.nextInt(cards.size()));
        if (from == to) {
            return;
        }
        try {
            transfers.transfer(from, to, 1 + random.nextInt(50));
        } catch (TransferRefusedException notEnoughCredit) {
            // a card ran low; the money stays where it was
        }
    }

    /** A fraud check that holds the transfers it is told to hold until the test opens the gate. */
    private static final class GateCheck implements FraudCheck {
        private final Set<Thread> arrived = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);
        private final Queue<String> problems;
        private final Predicate<GiftCard> held;

        GateCheck(Queue<String> problems, Predicate<GiftCard> held) {
            this.problems = problems;
            this.held = held;
        }

        @Override
        public boolean allows(GiftCard from, long cents) {
            if (!Thread.holdsLock(from)) {
                problems.add("the fraud check ran while " + from + " was not locked");
            }
            if (!held.test(from)) {
                return true;
            }
            arrived.add(Thread.currentThread());
            try {
                gate.await(5, TimeUnit.SECONDS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            return true;
        }

        boolean arrived(Thread thread) {
            return arrived.contains(thread);
        }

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
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (STARTED.isEmpty()) {
            return;
        }
        if (deadlocked(List.copyOf(STARTED))) {
            fail("An earlier run deadlocked and its threads are still stuck: fix the lock order first");
        }
        fail("Transfer threads from an earlier run never finished and are still running: fix that first");
    }

    private static void awaitFinished(List<Thread> threads) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        while (threads.stream().anyMatch(Thread::isAlive)) {
            if (deadlocked(threads)) {
                fail("Deadlock: transfers hold one card each and wait forever for another's");
            }
            if (System.nanoTime() > deadline) {
                fail("the transfers did not finish within two seconds");
            }
            Thread.sleep(1);
        }
    }

    private static boolean deadlocked(List<Thread> threads) {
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

    private static void waitUntil(BooleanSupplier condition, String message)
            throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }
}
