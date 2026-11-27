package digitalwallet.service;

import static digitalwallet.spec.TransactionSpecs.any;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.fail;

import digitalwallet.ManualClock;
import digitalwallet.exception.IdempotencyKeyReusedException;
import digitalwallet.exception.InsufficientFundsException;
import digitalwallet.model.Deposit;
import digitalwallet.model.Transaction;
import digitalwallet.model.Transfer;
import digitalwallet.repository.InMemoryTransactionLog;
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
import java.util.Random;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("Wallet, many threads at once, hidden cases")
class ConcurrentTransfersHiddenTest {
    /** Every thread this class has started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();

    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));

    private final Queue<String> problems = new ConcurrentLinkedQueue<>();
    private final GatedLog log = new GatedLog(problems);
    private final Wallet wallet = new Wallet(log, clock);
    private final List<Thread> threads = new ArrayList<>();

    @Tag("concurrency")
    @Test
    @DisplayName("three accounts send money around a circle at the same moment, and every transfer finishes")
    void circleOfThreeFinishes() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        String ana = funded(wallet, "Ana", 2_000);
        String ben = funded(wallet, "Ben", 2_000);
        String cy = funded(wallet, "Cy", 2_000);
        log.close();
        CountDownLatch start = new CountDownLatch(1);
        try {
            race(start, () -> wallet.transfer(ana, ben, 100));
            race(start, () -> wallet.transfer(ben, cy, 200));
            race(start, () -> wallet.transfer(cy, ana, 300));
            start.countDown();
            waitUntil(() -> log.settled(threads), "each transfer should be recording itself or waiting for an account");
        } finally {
            log.open();
        }
        awaitFinished();

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(2_200, wallet.balance(ana));
        assertEquals(1_900, wallet.balance(ben));
        assertEquals(1_900, wallet.balance(cy));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("money added while a transfer spends from the same account is never lost")
    void depositWaitsForTransfer() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        String ana = funded(wallet, "Ana", 2_000);
        String ben = funded(wallet, "Ben", 0);
        log.close();
        try {
            Thread spending = race(null, () -> wallet.transfer(ana, ben, 500));
            waitUntil(() -> log.arrived(spending) || !spending.isAlive(), "Ana's transfer should reach the log");
            Thread adding = race(null, () -> wallet.addMoney(ana, 300));
            waitUntil(
                    () -> waitingFor(adding, spending) || log.arrived(adding) || !adding.isAlive(),
                    "the deposit should wait for Ana's account");
        } finally {
            log.open();
        }
        awaitFinished();

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(1_800, wallet.balance(ana));
        assertEquals(500, wallet.balance(ben));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("the same key with two different amounts at the same moment makes one transfer and refuses the other")
    void reusedKeyAtOnce() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        String ana = funded(wallet, "Ana", 2_000);
        String ben = funded(wallet, "Ben", 0);
        Queue<String> refusals = new ConcurrentLinkedQueue<>();
        log.close();
        try {
            Thread first = race(null, () -> wallet.transfer("pay-1", ana, ben, 500));
            waitUntil(() -> log.arrived(first) || !first.isAlive(), "the first call should reach the log");
            Thread other = race(null, () -> {
                try {
                    wallet.transfer("pay-1", ana, ben, 700);
                } catch (IdempotencyKeyReusedException reused) {
                    refusals.add("refused");
                }
            });
            waitUntil(
                    () -> log.arrived(other) || waiting(other) || !other.isAlive(),
                    "the second call should wait for the first, or reach the log");
        } finally {
            log.open();
        }
        awaitFinished();

        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(List.of("refused"), List.copyOf(refusals), "a key that made one transfer must refuse another");
        assertEquals(1_500, wallet.balance(ana), "only the first transfer should move money");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("four threads making random transfers among four accounts never lose a cent, and the log agrees")
    void randomTransfersKeepTheTotal() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        Wallet shared = new Wallet(new InMemoryTransactionLog(), clock);
        List<String> accounts = new ArrayList<>();
        for (String owner : List.of("Ana", "Ben", "Cy", "Dee")) {
            accounts.add(funded(shared, owner, 10_000));
        }
        CountDownLatch start = new CountDownLatch(1);
        for (int seed = 0; seed < 4; seed++) {
            Random random = new Random(seed);
            race(start, () -> {
                for (int i = 0; i < 300; i++) {
                    sendRandomly(shared, accounts, random);
                }
            });
        }
        start.countDown();
        awaitFinished();

        assertEquals(List.of(), problems.stream().distinct().limit(3).toList());
        assertEquals(40_000, accounts.stream().mapToLong(shared::balance).sum());
        for (String account : accounts) {
            assertEquals(shared.balance(account), replay(shared.history(account, any()), account),
                    account + "'s history, replayed in order, should add up to its balance without going below zero");
        }
    }

    private static void sendRandomly(Wallet wallet, List<String> accounts, Random random) {
        String from = accounts.get(random.nextInt(accounts.size()));
        String to = accounts.get(random.nextInt(accounts.size()));
        if (from.equals(to)) {
            return;
        }
        try {
            wallet.transfer(from, to, 1 + random.nextInt(50));
        } catch (InsufficientFundsException notEnough) {
            // the account ran low; nothing moved
        }
    }

    /** The balance an account's history adds up to, or -1 if it would dip below zero on the way. */
    private static long replay(List<Transaction> history, String account) {
        long balance = 0;
        for (Transaction transaction : history) {
            balance += transaction.addsTo(account) ? transaction.amountCents() : -transaction.amountCents();
            if (balance < 0) {
                return -1;
            }
        }
        return balance;
    }

    private static String funded(Wallet wallet, String owner, long cents) {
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
                fail("Deadlock: each transfer holds one account's lock and waits forever for another's."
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
