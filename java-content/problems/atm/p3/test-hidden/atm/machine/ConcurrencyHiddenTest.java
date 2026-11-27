package atm.machine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.fail;

import atm.bank.InMemoryBank;
import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Queue;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

/** The same gate as the visible tests: the bank's clock holds the first ATM inside its account's lock. */
@DisplayName("Two ATMs on one account, part 3, hidden cases")
class ConcurrencyHiddenTest {
    /** Every helper thread these tests have started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();
    private static final Banknotes PLENTY =
            new Banknotes(Map.of(Denomination.FIFTY, 100, Denomination.TWENTY, 100, Denomination.TEN, 100));

    @Tag("concurrency")
    @Test
    @DisplayName("a deposit waits while another ATM is in the middle of a withdrawal from the same account")
    void aDepositWaitsForAWithdrawal() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GateClock clock = new GateClock();
        InMemoryBank bank = jointAccount(clock, 30_000);
        Atm first = signedIn(bank, "A", "1111");
        Atm second = signedIn(bank, "B", "2222");
        Queue<String> outcomes = new ConcurrentLinkedQueue<>();

        clock.arm();
        Thread holder = startDaemon("first", () -> first.withdraw(20_000), outcomes);
        Thread waiter = null;
        try {
            clock.awaitHeld();
            waiter = startDaemon("second", () -> second.deposit(5_000), outcomes);
            assertWaitsFor(waiter, holder, "the deposit ran while a withdrawal was in the middle of changing the balance: deposits need the account's lock too");
        } finally {
            clock.open();
            joinAll(holder, waiter);
        }

        assertAllFinished(holder, waiter);
        assertEquals(List.of("first ok", "second ok"), sorted(outcomes));
        assertEquals(15_000, bank.balance("A"));
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a balance check waits while another ATM is in the middle of a withdrawal from the same account")
    void aBalanceCheckWaitsForAWithdrawal() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GateClock clock = new GateClock();
        InMemoryBank bank = jointAccount(clock, 30_000);
        Atm first = signedIn(bank, "A", "1111");
        Atm second = signedIn(bank, "B", "2222");
        Queue<String> outcomes = new ConcurrentLinkedQueue<>();
        AtomicLong seen = new AtomicLong(-1);

        clock.arm();
        Thread holder = startDaemon("first", () -> first.withdraw(20_000), outcomes);
        Thread waiter = null;
        try {
            clock.awaitHeld();
            waiter = startDaemon("second", () -> seen.set(second.balance()), outcomes);
            assertWaitsFor(waiter, holder, "the balance was read while a withdrawal was in the middle of changing it: reads need the account's lock too");
        } finally {
            clock.open();
            joinAll(holder, waiter);
        }

        assertAllFinished(holder, waiter);
        assertEquals(List.of("first ok", "second ok"), sorted(outcomes));
        assertEquals(10_000, seen.get());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("withdrawals from different accounts never wait for each other")
    void differentAccountsNeverWait() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GateClock clock = new GateClock();
        InMemoryBank bank = new InMemoryBank(clock);
        bank.openAccount("ANA", 30_000, 100_000);
        bank.openAccount("BEN", 30_000, 100_000);
        bank.issueCard("A", "1111", "ANA");
        bank.issueCard("C", "3333", "BEN");
        Atm first = signedIn(bank, "A", "1111");
        Atm other = signedIn(bank, "C", "3333");
        Queue<String> outcomes = new ConcurrentLinkedQueue<>();

        clock.arm();
        Thread holder = startDaemon("first", () -> first.withdraw(20_000), outcomes);
        Thread elsewhere = null;
        try {
            clock.awaitHeld();
            elsewhere = startDaemon("other", () -> other.withdraw(10_000), outcomes);
            elsewhere.join(TimeUnit.SECONDS.toMillis(2));
            assertFalse(elsewhere.isAlive(), "a withdrawal from another account waited: lock each account, not the whole bank");
            assertEquals(List.of("other ok"), List.copyOf(outcomes));
        } finally {
            clock.open();
            joinAll(holder, elsewhere);
        }

        assertAllFinished(holder, elsewhere);
        assertEquals(10_000, bank.balance("A"));
        assertEquals(20_000, bank.balance("C"));
    }

    private static InMemoryBank jointAccount(Clock clock, long balanceCents) {
        InMemoryBank bank = new InMemoryBank(clock);
        bank.openAccount("JOINT", balanceCents, 100_000);
        bank.issueCard("A", "1111", "JOINT");
        bank.issueCard("B", "2222", "JOINT");
        return bank;
    }

    private static Atm signedIn(InMemoryBank bank, String cardNumber, String pin) {
        Atm atm = new Atm(bank, new CashDispenser(PLENTY));
        atm.insertCard(cardNumber);
        atm.enterPin(pin);
        return atm;
    }

    private static List<String> sorted(Queue<String> outcomes) {
        List<String> list = new ArrayList<>(outcomes);
        Collections.sort(list);
        return list;
    }

    /** Fails at once, starting no threads, if threads from an earlier run are still stuck. */
    private static void failIfAnEarlierRunIsStuck() {
        STARTED.removeIf(thread -> !thread.isAlive());
        if (!STARTED.isEmpty()) {
            fail("Threads from an earlier run are still stuck inside the bank: is a lock never released?");
        }
    }

    /** Runs the work on a daemon thread and records "name ok", or the name and the exception it threw. */
    private static Thread startDaemon(String name, Runnable work, Queue<String> outcomes) {
        Thread thread = new Thread(() -> {
            try {
                work.run();
                outcomes.add(name + " ok");
            } catch (RuntimeException e) {
                outcomes.add(name + " " + e.getClass().getSimpleName());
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
                fail("the second ATM neither finished nor waited for the first one's lock");
            }
            Thread.sleep(1);
        }
    }

    /** True while the waiter is blocked on a lock the holder owns, or on one no single thread owns. */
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
            assertFalse(thread.isAlive(), "an ATM is stuck in the bank: is a lock never released?");
        }
    }

    /** A clock that, once armed, holds the first thread that reads it until the test opens the gate. */
    private static final class GateClock extends Clock {
        private static final Instant NOW = Instant.parse("2026-03-02T09:00:00Z");
        private final AtomicBoolean armed = new AtomicBoolean();
        private final CountDownLatch held = new CountDownLatch(1);
        private final CountDownLatch gate = new CountDownLatch(1);

        void arm() {
            armed.set(true);
        }

        void awaitHeld() throws InterruptedException {
            if (!held.await(5, TimeUnit.SECONDS)) {
                fail("the withdrawal never read the bank's clock: read the date while holding the account's lock");
            }
        }

        void open() {
            gate.countDown();
        }

        @Override
        public Instant instant() {
            if (armed.compareAndSet(true, false)) {
                held.countDown();
                try {
                    gate.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }
            return NOW;
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            throw new UnsupportedOperationException("GateClock always runs on UTC");
        }
    }
}
