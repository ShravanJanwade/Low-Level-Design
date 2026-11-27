package dailygrind.bank;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import java.util.Queue;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

@DisplayName("BankAccount, hidden cases")
class BankAccountHiddenTest {
    private static final AuditTrail QUIET = change -> {};

    /** Written after every operation, so the compiler cannot batch a thread's updates into one. */
    private static volatile int heartbeat;

    /** Threads of the previous repeated run; a run refuses to start more while any is stuck. */
    private static final List<Thread> EARLIER = new ArrayList<>();

    @Test
    @DisplayName("rejects deposits and withdrawals of zero or less")
    void rejectsNonPositiveAmounts() {
        BankAccount account = new BankAccount(1_000, QUIET);

        assertThrows(IllegalArgumentException.class, () -> account.deposit(0));
        assertThrows(IllegalArgumentException.class, () -> account.withdraw(-5));
    }

    @Test
    @DisplayName("a statement already handed out does not change when the account does")
    void statementIsACopy() {
        BankAccount account = new BankAccount(1_000, QUIET);
        account.deposit(100);
        List<String> earlier = account.statement();

        account.withdraw(50);

        assertEquals(List.of("deposit 100"), earlier);
    }

    @Tag("concurrency")
    @Test
    @DisplayName("deposits and withdrawals at the same time keep the statement in step with the balance")
    void statementMatchesBalance() throws InterruptedException {
        for (Thread earlier : EARLIER) {
            assertFalse(earlier.isAlive(), "a thread from an earlier run is still stuck; does every path release the lock?");
        }
        EARLIER.clear();
        long opening = 10_000;
        BankAccount account = new BankAccount(opening, QUIET);
        CountDownLatch ready = new CountDownLatch(8);
        Queue<String> problems = new ConcurrentLinkedQueue<>();
        List<Thread> threads = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            boolean depositor = i % 2 == 0;
            threads.add(start(() -> mixedWork(account, ready, depositor), problems));
        }
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(10);
        for (Thread thread : threads) {
            thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
            assertFalse(thread.isAlive(), "a thread never finished; is a lock never released?");
        }

        assertEquals(List.of(), problems.stream().distinct().limit(3).toList());
        long fromStatement = opening;
        int deposits = 0;
        for (String line : account.statement()) {
            long amount = Long.parseLong(line.substring(line.indexOf(' ') + 1));
            boolean deposit = line.startsWith("deposit");
            fromStatement += deposit ? amount : -amount;
            deposits += deposit ? 1 : 0;
        }
        assertEquals(8_000, deposits, "every deposit belongs on the statement");
        assertEquals(account.balanceCents(), fromStatement, "the statement does not add up to the balance");
        assertTrue(account.balanceCents() >= 0, "the balance went below zero");
    }

    private static void mixedWork(BankAccount account, CountDownLatch ready, boolean depositor) {
        ready.countDown();
        while (ready.getCount() > 0) {
            Thread.onSpinWait();
        }
        for (int i = 0; i < 2_000; i++) {
            if (depositor) {
                account.deposit(3);
            } else {
                try {
                    account.withdraw(5);
                } catch (InsufficientFundsException e) {
                    // Refused while the account is short; that is allowed.
                }
            }
            heartbeat = i;
        }
    }

    private static Thread start(Runnable work, Queue<String> problems) {
        Thread thread =
                new Thread(
                        () -> {
                            try {
                                work.run();
                            } catch (RuntimeException e) {
                                problems.add(e.toString());
                            }
                        });
        thread.setDaemon(true);
        thread.start();
        EARLIER.add(thread);
        return thread;
    }
}
