package digitalwallet;

import static digitalwallet.spec.TransactionSpecs.any;
import static digitalwallet.spec.TransactionSpecs.moneyOut;

import digitalwallet.exception.IdempotencyKeyReusedException;
import digitalwallet.exception.InsufficientFundsException;
import digitalwallet.exception.LimitExceededException;
import digitalwallet.model.Deposit;
import digitalwallet.model.Transaction;
import digitalwallet.model.Transfer;
import digitalwallet.repository.InMemoryTransactionLog;
import digitalwallet.repository.TransactionLog;
import digitalwallet.service.Wallet;
import digitalwallet.strategy.DailyLimit;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/** Runs every part: deposits and transfers, a history search, crossing transfers on two threads and a retry. */
public final class Main {
    private static final int ROUNDS = 200;
    private static final long DAILY_LIMIT_CENTS = 30_000;

    public static void main(String[] args) throws InterruptedException {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        TransactionLog log = new InMemoryTransactionLog();
        Wallet wallet = new Wallet(log, new DailyLimit(log, clock, DAILY_LIMIT_CENTS), clock);
        System.out.println("Each account may send " + money(DAILY_LIMIT_CENTS) + " a day");
        String ana = wallet.openAccount("Ana");
        String ben = wallet.openAccount("Ben");
        String cy = wallet.openAccount("Cy");
        System.out.println(describe(wallet.addMoney(ana, 50_000)));
        System.out.println(describe(wallet.addMoney(ben, 50_000)));
        clock.advance(Duration.ofMinutes(5));
        System.out.println(describe(wallet.transfer(ana, cy, 2_500)));
        try {
            wallet.transfer(cy, ben, 9_000);
        } catch (InsufficientFundsException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
        System.out.println("Ana's money out: " + wallet.history(ana, moneyOut(ana)).size() + " transfer");

        System.out.println("Two threads send 1.00 back and forth between Ana and Ben, " + ROUNDS + " times each");
        boolean finished = crossTransfers(wallet, ana, ben);
        System.out.println("Both threads finished: " + finished + ". " + balance(wallet, ana) + ", " + balance(wallet, ben));

        Transfer sent = wallet.transfer("phone-42", ana, cy, 1_500);
        Transfer retried = wallet.transfer("phone-42", ana, cy, 1_500);
        System.out.println("The phone sends transfer phone-42, then retries it: " + sent.id() + ", then " + retried.id());
        try {
            wallet.transfer("phone-42", ana, cy, 9_900);
        } catch (IdempotencyKeyReusedException reused) {
            System.out.println("Refused: " + reused.getMessage());
        }
        System.out.println("Balances: " + balance(wallet, ana) + ", " + balance(wallet, ben) + ", " + balance(wallet, cy));
        System.out.println("Cy's history: " + wallet.history(cy, any()).size() + " transactions");
        try {
            wallet.transfer(ana, cy, 7_000);
        } catch (LimitExceededException limited) {
            System.out.println("Refused: " + limited.getMessage());
        }
        clock.advance(Duration.ofDays(1));
        System.out.println("A day later: " + describe(wallet.transfer(ana, cy, 7_000)));
    }

    /** Starts two threads at the same moment, one sending Ana to Ben and one Ben to Ana. */
    private static boolean crossTransfers(Wallet wallet, String ana, String ben) throws InterruptedException {
        CountDownLatch start = new CountDownLatch(1);
        Thread anaToBen = sender(wallet, ana, ben, start);
        Thread benToAna = sender(wallet, ben, ana, start);
        start.countDown();
        anaToBen.join(TimeUnit.SECONDS.toMillis(5));
        benToAna.join(TimeUnit.SECONDS.toMillis(5));
        return !anaToBen.isAlive() && !benToAna.isAlive();
    }

    private static Thread sender(Wallet wallet, String from, String to, CountDownLatch start) {
        Thread thread = new Thread(() -> {
            awaitQuietly(start);
            for (int i = 0; i < ROUNDS; i++) {
                wallet.transfer(from, to, 100);
            }
        });
        thread.setDaemon(true);
        thread.start();
        return thread;
    }

    private static void awaitQuietly(CountDownLatch latch) {
        try {
            latch.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    static String describe(Transaction transaction) {
        String start = transaction.id() + " " + time(transaction.time()) + " " + money(transaction.amountCents());
        if (transaction instanceof Deposit deposit) {
            return start + " added to " + deposit.accountId();
        }
        Transfer transfer = (Transfer) transaction;
        return start + " sent from " + transfer.fromAccountId() + " to " + transfer.toAccountId();
    }

    static String balance(Wallet wallet, String accountId) {
        return wallet.owner(accountId) + " " + money(wallet.balance(accountId));
    }

    static LocalTime time(Instant instant) {
        return LocalTime.ofInstant(instant, ZoneOffset.UTC);
    }

    static String money(long cents) {
        return String.format("%d.%02d", cents / 100, cents % 100);
    }
}
