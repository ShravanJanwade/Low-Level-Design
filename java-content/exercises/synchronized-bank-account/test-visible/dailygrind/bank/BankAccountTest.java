package dailygrind.bank;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("BankAccount")
class BankAccountTest {
    private static final AuditTrail QUIET = change -> {};

    /** Written after every operation, so the compiler cannot batch a thread's updates into one. */
    private static volatile int heartbeat;

    /** Threads started since the last check; a run refuses to start more while any is stuck. */
    private static final List<Thread> EARLIER = new ArrayList<>();

    @Test
    @DisplayName("a deposit and a withdrawal update the balance and the statement")
    void depositThenWithdraw() {
        BankAccount account = new BankAccount(1_000, QUIET);

        account.deposit(500);
        account.withdraw(300);

        assertEquals(1_200, account.balanceCents());
        assertEquals(List.of("deposit 500", "withdraw 300"), account.statement());
    }

    @Test
    @DisplayName("a withdrawal larger than the balance is refused and changes nothing")
    void overdraftRefused() {
        BankAccount account = new BankAccount(100, QUIET);

        assertThrows(InsufficientFundsException.class, () -> account.withdraw(300));

        assertEquals(100, account.balanceCents());
        assertEquals(List.of(), account.statement());
    }

    @Tag("concurrency")
    @Test
    @DisplayName("eight tills depositing at the same time lose no money and no statement lines")
    void eightTillsDeposit() throws InterruptedException {
        refuseIfEarlierRunIsStuck();
        BankAccount account = new BankAccount(0, QUIET);

        runTogether(
                8,
                () -> {
                    for (int i = 0; i < 2_000; i++) {
                        account.deposit(1);
                        heartbeat = i;
                    }
                });

        assertEquals(16_000, account.balanceCents(), "some deposits were lost");
        assertEquals(16_000, account.statement().size(), "some statement lines were lost");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("eight threads draining 8,000 cents take exactly 8,000, and the balance ends at zero")
    void drainToZero() throws InterruptedException {
        refuseIfEarlierRunIsStuck();
        BankAccount account = new BankAccount(8_000, QUIET);
        AtomicInteger taken = new AtomicInteger();

        runTogether(
                8,
                () -> {
                    for (int i = 0; i < 2_000; i++) {
                        try {
                            account.withdraw(1);
                            taken.incrementAndGet();
                        } catch (InsufficientFundsException e) {
                            // The account is empty; this withdrawal is refused.
                        }
                        heartbeat = i;
                    }
                });

        assertEquals(0, account.balanceCents());
        assertEquals(8_000, taken.get(), "the withdrawals must take exactly what was there");
    }

    @Tag("concurrency")
    @Test
    @DisplayName("a deposit can finish while another deposit waits on the slow audit trail")
    void auditOutsideTheLock() throws InterruptedException {
        refuseIfEarlierRunIsStuck();
        CountDownLatch auditGate = new CountDownLatch(1);
        AtomicInteger reports = new AtomicInteger();
        AtomicBoolean firstInAudit = new AtomicBoolean();
        AuditTrail slowFirstReport =
                change -> {
                    if (reports.incrementAndGet() == 1) {
                        firstInAudit.set(true);
                        awaitQuietly(auditGate);
                    }
                };
        BankAccount account = new BankAccount(0, slowFirstReport);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        Thread first = startDaemon(() -> account.deposit(100), problems);
        Thread second = null;
        try {
            waitUntil(
                    () -> firstInAudit.get() && waiting(first),
                    "the first deposit should be waiting inside audit.report()");
            Thread other = startDaemon(() -> account.deposit(200), problems);
            second = other;
            waitUntil(() -> !other.isAlive() || waiting(other), "the second deposit neither finished nor waited");

            assertFalse(
                    other.isAlive(),
                    "The second deposit waited while the first was inside audit.report()."
                            + " Release the account's lock before calling the audit trail.");
        } finally {
            auditGate.countDown();
        }
        first.join(5_000);
        second.join(5_000);
        assertEquals(List.of(), List.copyOf(problems));
        assertEquals(300, account.balanceCents());
    }

    /** Starts the threads, holds them at the start line until all are running, then joins them. */
    static void runTogether(int threads, Runnable work) throws InterruptedException {
        CountDownLatch ready = new CountDownLatch(threads);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        List<Thread> started = new ArrayList<>();
        for (int i = 0; i < threads; i++) {
            started.add(
                    startDaemon(
                            () -> {
                                ready.countDown();
                                while (ready.getCount() > 0) {
                                    Thread.onSpinWait();
                                }
                                work.run();
                            },
                            problems));
        }
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(10);
        for (Thread thread : started) {
            thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            assertFalse(thread.isAlive(), "a thread never finished; is a lock never released?");
        }
        assertEquals(List.of(), problems.stream().distinct().limit(3).toList(), "a thread failed");
    }

    /** Work for a helper thread, which may throw; anything it throws is recorded as a problem. */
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
        thread.start();
        EARLIER.add(thread);
        return thread;
    }

    /** Fails at once if a thread from an earlier run is still alive, so stuck threads never pile up. */
    static void refuseIfEarlierRunIsStuck() {
        for (Thread earlier : EARLIER) {
            assertFalse(
                    earlier.isAlive(),
                    "a thread from an earlier run is still stuck; does every path release the lock?");
        }
        EARLIER.clear();
    }

    static boolean waiting(Thread thread) {
        Thread.State state = thread.getState();
        return state == Thread.State.BLOCKED
                || state == Thread.State.WAITING
                || state == Thread.State.TIMED_WAITING;
    }

    static void awaitQuietly(CountDownLatch latch) {
        try {
            if (!latch.await(5, TimeUnit.SECONDS)) {
                throw new IllegalStateException("the test never opened the audit gate");
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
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
