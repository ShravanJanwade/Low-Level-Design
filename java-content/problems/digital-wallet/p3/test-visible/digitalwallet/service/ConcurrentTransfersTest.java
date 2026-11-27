package digitalwallet.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import digitalwallet.ManualClock;
import digitalwallet.model.Deposit;
import digitalwallet.model.Transaction;
import digitalwallet.model.Transfer;
import digitalwallet.repository.TransactionLog;
import digitalwallet.spec.TransactionSpec;
import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("Wallet, many threads at once")
class ConcurrentTransfersTest {
    /** Every thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    private final Queue<String> problems = new ConcurrentLinkedQueue<>();
    private final GatedLog log = new GatedLog(problems);
    private final Wallet wallet = new Wallet(log, new ManualClock(Instant.parse("2026-03-02T09:00:00Z")));
    private final List<Thread> threads = new ArrayList<>();

    @Tag("concurrency")
    @Test
    @DisplayName("Ana and Ben send each other money at the same moment, and both transfers finish")
    void crossingTransfersFinish() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        String ana = funded("Ana", 2_000);
        String ben = funded("Ben", 2_000);
        log.close();
        CountDownLatch start = new CountDownLatch(1);
        try {
            race(start, () -> wallet.transfer(ana, ben, 500));
            race(start, () -> wallet.transfer(ben, ana, 300));
            start.countDown();
            waitUntil(() -> log.settled(threads), "each transfer should be recording itself or waiting for an account");
        } finally {
            log.open();
        }
        awaitFinished();

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(1_800, wallet.balance(ana));
        assertEquals(2_200, wallet.balance(ben));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("transfers between two different pairs of accounts run at the same time")
    void unrelatedTransfersRunTogether() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        String ana = funded("Ana", 2_000);
        String ben = funded("Ben", 0);
        String cy = funded("Cy", 2_000);
        String dee = funded("Dee", 0);
        log.close();
        boolean together;
        try {
            Thread first = race(null, () -> wallet.transfer(ana, ben, 500));
            waitUntil(() -> log.arrived(first) || !first.isAlive(), "Ana's transfer to Ben should reach the log");
            Thread second = race(null, () -> wallet.transfer(cy, dee, 300));
            waitUntil(
                    () -> log.arrived(second) || waitingFor(second, first) || !second.isAlive(),
                    "Cy's transfer to Dee should reach the log, or wait for Ana's");
            together = log.arrived(second);
        } finally {
            log.open();
        }
        awaitFinished();

        assertEquals(List.of(), List.copyOf(problems));
        assertTrue(together, "Cy's transfer to Dee waited for Ana's to Ben, though they share no account: lock only the two accounts a transfer uses");
        assertEquals(1_500, wallet.balance(ana));
        assertEquals(300, wallet.balance(dee));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a transfer that waits for a busy account holds no lock on its other account")
    void waitingTransferHoldsNothing() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        String a1 = funded("Ana", 2_000);
        String a2 = funded("Ben", 2_000);
        String a3 = funded("Cy", 0);
        String a4 = funded("Dee", 0);
        log.close();
        boolean thirdRan;
        try {
            Thread busy = race(null, () -> wallet.transfer(a1, a3, 100));
            waitUntil(() -> log.arrived(busy) || !busy.isAlive(), "A1 to A3 should reach the log");
            Thread waiter = race(null, () -> wallet.transfer(a2, a1, 200));
            waitUntil(
                    () -> waitingFor(waiter, busy) || log.arrived(waiter) || !waiter.isAlive(),
                    "A2 to A1 should wait for A1, which A1 to A3 is using");
            Thread third = race(null, () -> wallet.transfer(a2, a4, 300));
            waitUntil(
                    () -> log.arrived(third) || waitingFor(third, waiter) || waitingFor(third, busy) || !third.isAlive(),
                    "A2 to A4 should reach the log, or wait for a lock");
            thirdRan = log.arrived(third);
        } finally {
            log.open();
        }
        awaitFinished();

        assertEquals(List.of(), List.copyOf(problems));
        assertTrue(
                thirdRan,
                "A2 to A4 had to wait, though no running transfer uses A2 or A4. While A2 to A1 waited for A1,"
                        + " it held A2: lock the lower account id first, so a waiting transfer holds nothing");
        assertEquals(2_100, wallet.balance(a1));
        assertEquals(1_500, wallet.balance(a2));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two calls with the same idempotency key at the same moment move the money once")
    void retriesAtOnceMoveMoneyOnce() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        String ana = funded("Ana", 2_000);
        String ben = funded("Ben", 0);
        Queue<Transfer> results = new ConcurrentLinkedQueue<>();
        log.close();
        try {
            Thread first = race(null, () -> results.add(wallet.transfer("pay-1", ana, ben, 500)));
            waitUntil(() -> log.arrived(first) || !first.isAlive(), "the first call should reach the log");
            Thread retry = race(null, () -> results.add(wallet.transfer("pay-1", ana, ben, 500)));
            waitUntil(
                    () -> log.arrived(retry) || waiting(retry) || !retry.isAlive(),
                    "the retry should wait for the first call, or reach the log");
        } finally {
            log.open();
        }
        awaitFinished();

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(2, results.size(), "both calls should return a transfer");
        assertEquals(1, Set.copyOf(results).size(), "both calls should get back the same transfer");
        assertEquals(1_500, wallet.balance(ana), "the money should move once");
        assertEquals(500, wallet.balance(ben));
    }

    private String funded(String owner, long cents) {
        String id = wallet.openAccount(owner);
        if (cents > 0) {
            wallet.addMoney(id, cents);
        }
        return id;
    }

    /** A wallet call for a racing thread; anything it throws is recorded as a problem. */
    private interface Call {
        void run();
    }

    private Thread race(CountDownLatch start, Call call) {
        Thread thread = new Thread(() -> {
            try {
                if (start != null) {
                    start.await();
                }
                call.run();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            } catch (RuntimeException e) {
                problems.add(e.toString());
            }
        });
        thread.setDaemon(true);
        STARTED.add(thread);
        threads.add(thread);
        thread.start();
        return thread;
    }

    /**
     * A log that, once closed, holds every transaction inside append until the test opens it, and
     * reports two transactions that are inside at the same moment and change the same account.
     */
    static final class GatedLog implements TransactionLog {
        private final List<Transaction> transactions = new ArrayList<>(); // guarded by this
        private final Map<Thread, Transaction> inside = new HashMap<>(); // guarded by this
        private final Set<Thread> arrived = ConcurrentHashMap.newKeySet();
        private final CountDownLatch gate = new CountDownLatch(1);
        private final Queue<String> problems;
        private volatile boolean closed;

        GatedLog(Queue<String> problems) {
            this.problems = problems;
        }

        @Override
        public void append(Transaction transaction) {
            if (closed) {
                enter(transaction);
                try {
                    gate.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
                leave();
            }
            synchronized (this) {
                transactions.add(transaction);
            }
        }

        @Override
        public synchronized List<Transaction> matching(TransactionSpec spec) {
            return transactions.stream().filter(spec::isSatisfiedBy).toList();
        }

        private synchronized void enter(Transaction transaction) {
            for (Transaction other : inside.values()) {
                Set<String> shared = new HashSet<>(accounts(other));
                shared.retainAll(accounts(transaction));
                if (!shared.isEmpty()) {
                    problems.add(other.id() + " and " + transaction.id() + " were recorded at the same moment,"
                            + " though both change " + shared + ": hold the accounts' locks while you record");
                }
            }
            inside.put(Thread.currentThread(), transaction);
            arrived.add(Thread.currentThread());
        }

        private synchronized void leave() {
            inside.remove(Thread.currentThread());
        }

        private static Set<String> accounts(Transaction transaction) {
            if (transaction instanceof Transfer transfer) {
                return Set.of(transfer.fromAccountId(), transfer.toAccountId());
            }
            return Set.of(((Deposit) transaction).accountId());
        }

        void close() {
            closed = true;
        }

        void open() {
            gate.countDown();
        }

        boolean arrived(Thread thread) {
            return arrived.contains(thread);
        }

        /** True once every thread is inside append, is waiting for a lock, or has stopped. */
        boolean settled(List<Thread> threads) {
            return threads.stream().allMatch(t -> arrived(t) || waiting(t) || !t.isAlive());
        }
    }

    private static boolean waiting(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.BLOCKED || state == Thread.State.WAITING || state == Thread.State.TIMED_WAITING;
    }

    /** True when the waiter is blocked on a lock that the holder owns. */
    private static boolean waitingFor(Thread waiter, Thread holder) {
        ThreadInfo info = ManagementFactory.getThreadMXBean().getThreadInfo(waiter.getId());
        return info != null && info.getLockOwnerId() == holder.getId();
    }

    /** Fails at once, starting no threads, if threads from an earlier run are still stuck in the wallet. */
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (STARTED.isEmpty()) {
            return;
        }
        if (deadlocked(List.copyOf(STARTED))) {
            fail("An earlier run deadlocked and its threads are still stuck: lock the lower account id first");
        }
        fail("Threads from an earlier run never finished and are still running: fix that first");
    }

    /** Waits for every racing thread to end, failing fast if the JVM sees them deadlocked. */
    private void awaitFinished() throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        while (threads.stream().anyMatch(Thread::isAlive)) {
            if (deadlocked(threads)) {
                fail("Deadlock: each transfer holds one account's lock and waits forever for the other's."
                        + " Lock the lower account id first, every time");
            }
            if (System.nanoTime() > deadline) {
                fail("the racing calls did not finish within two seconds: is a lock never released?");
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

    private static void waitUntil(BooleanSupplier condition, String message) throws InterruptedException {
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(5);
        while (!condition.getAsBoolean()) {
            if (System.nanoTime() > deadline) {
                fail(message);
            }
            Thread.sleep(1);
        }
    }
}
