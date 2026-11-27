package dailygrind.bank;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.atomic.AtomicInteger;

/** Four tills deposit the day's takings at the same time; then the office tries to pay a big bill. */
public class Main {
    private static final int TILLS = 4;
    private static final int DEPOSITS_PER_TILL = 100;
    private static final long DEPOSIT_CENTS = 250;

    public static void main(String[] args) throws InterruptedException {
        AtomicInteger reports = new AtomicInteger();
        BankAccount account = new BankAccount(0, change -> reports.incrementAndGet());
        CountDownLatch open = new CountDownLatch(1);
        List<Thread> tills = new ArrayList<>();
        for (int i = 0; i < TILLS; i++) {
            Thread till = new Thread(() -> depositTakings(account, open));
            till.start();
            tills.add(till);
        }
        open.countDown();
        for (Thread till : tills) {
            till.join();
        }

        System.out.println("Deposited: " + TILLS * DEPOSITS_PER_TILL * DEPOSIT_CENTS + " cents");
        System.out.println("Balance: " + account.balanceCents() + " cents");
        System.out.println("Statement lines: " + account.statement().size());
        System.out.println("Audit reports: " + reports.get());
        try {
            account.withdraw(150_000);
        } catch (InsufficientFundsException e) {
            System.out.println("Supplier bill refused: " + e.getMessage());
        }
    }

    private static void depositTakings(BankAccount account, CountDownLatch open) {
        try {
            open.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return;
        }
        for (int i = 0; i < DEPOSITS_PER_TILL; i++) {
            account.deposit(DEPOSIT_CENTS);
        }
    }
}
