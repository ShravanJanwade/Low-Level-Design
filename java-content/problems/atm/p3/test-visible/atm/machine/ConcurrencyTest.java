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
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

/**
 * The bank's clock holds the first ATM in the middle of a withdrawal, where a thread-safe account holds its lock. The
 * test then starts a second ATM on the same account and checks that it waits for that lock instead of running alongside.
 */
@DisplayName("Two ATMs on one account, part 3")
class ConcurrencyTest {
    /** Every helper thread these tests have started, in every run so far. */
    private static final Set<Thread> STARTED = ConcurrentHashMap.newKeySet();
    private static final Banknotes PLENTY =
            new Banknotes(Map.of(Denomination.FIFTY, 100, Denomination.TWENTY, 100, Denomination.TEN, 100));

    @Tag("concurrency")
    @Test
    @DisplayName("a second ATM's withdrawal from the same account waits while the first is in the middle of one")
    void withdrawalsFromOneAccountTakeTurns() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GateClock clock = new GateClock();
        InMemoryBank bank = new InMemoryBank(clock);
        bank.openAccount("JOINT", 30_000, 100_000);
        bank.issueCard("A", "1111", "JOINT");
        bank.issueCard("B", "2222", "JOINT");
        Atm first = signedIn(bank, "A", "1111");
        Atm second = signedIn(bank, "B", "2222");
        Queue<String> outcomes = new ConcurrentLinkedQueue<>();

        clock.arm();
        Thread holder = startDaemon("first", () -> first.withdraw(20_000), outcomes);
        Thread waiter = null;
        try {
            clock.awaitHeld();
            waiter = startDaemon("second", () -> second.withdraw(20_000), outcomes);
            assertWaitsFor(waiter, holder,
                    "the second withdrawal ran while the first was in the middle of one: lock the account, and read the clock while holding the lock");
        } finally {
            clock.open();
            joinAll(holder, waiter);
        }

        assertAllFinished(holder, waiter);
        assertEquals(List.of("first ok", "second InsufficientFundsException"), sorted(outcomes));
        assertEquals(10_000, bank.balance("A"));
        assertEquals(PLENTY, second.notesLeft());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("two withdrawals that together pass the daily limit: the first is paid and the second refused")
    void theDailyLimitHoldsUnderARace() throws InterruptedException {
        failIfAnEarlierRunIsStuck();
        GateClock clock = new GateClock();
        InMemoryBank bank = new InMemoryBank(clock);
        bank.openAccount("JOINT", 100_000, 30_000);
        bank.issueCard("A", "1111", "JOINT");
        bank.issueCard("B", "2222", "JOINT");
        Atm first = signedIn(bank, "A", "1111");
        Atm second = signedIn(bank, "B", "2222");
        Queue<String> outcomes = new ConcurrentLinkedQueue<>();

        clock.arm();
        Thread holder = startDaemon("first", () -> first.withdraw(20_000), outcomes);
        Thread waiter = null;
        try {
            clock.awaitHeld();
            waiter = startDaemon("second", () -> second.withdraw(20_000), outcomes);
            assertWaitsFor(waiter, holder,
                    "the second withdrawal ran while the first was in the middle of one: check the limit and take the money under one lock");
        } finally {
            clock.open();
            joinAll(holder, waiter);
        }

        assertAllFinished(holder, waiter);
        assertEquals(List.of("first ok", "second DailyLimitExceededException"), sorted(outcomes));
        assertEquals(80_000, bank.balance("B"));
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
