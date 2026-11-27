package dailygrind.transfers;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/** Ana and Ben send each other credit at the same moment, through a fraud check that takes a while. */
public class Main {
    private static final long DAILY_LIMIT_CENTS = 5_000;

    public static void main(String[] args) throws InterruptedException {
        GiftCard ana = new GiftCard(1, "Ana", 2_000);
        GiftCard ben = new GiftCard(2, "Ben", 2_000);
        CountDownLatch bothChecking = new CountDownLatch(2);
        FraudCheck slowCheck =
                (card, cents) -> {
                    bothChecking.countDown();
                    awaitQuietly(bothChecking); // the fraud service takes a moment to answer
                    return card.sentTodayCents() + cents <= DAILY_LIMIT_CENTS;
                };
        CardTransfers transfers = new CardTransfers(slowCheck);

        Thread anaToBen = startDaemon(() -> transfers.transfer(ana, ben, 500));
        Thread benToAna = startDaemon(() -> transfers.transfer(ben, ana, 300));
        long deadline = System.nanoTime() + TimeUnit.SECONDS.toNanos(2);
        joinBy(anaToBen, deadline);
        joinBy(benToAna, deadline);

        boolean finished = !anaToBen.isAlive() && !benToAna.isAlive();
        System.out.println("Both transfers finished: " + finished);
        if (finished) {
            System.out.println("Ana: " + ana.balanceCents() + " cents, Ben: " + ben.balanceCents() + " cents");
        } else {
            System.out.println("Deadlock: each transfer holds one card and waits for the other");
        }
    }

    private static Thread startDaemon(Runnable work) {
        Thread thread = new Thread(work);
        thread.setDaemon(true);
        thread.start();
        return thread;
    }

    private static void joinBy(Thread thread, long deadline) throws InterruptedException {
        thread.join(Math.max(1, TimeUnit.NANOSECONDS.toMillis(deadline - System.nanoTime())));
    }

    private static void awaitQuietly(CountDownLatch latch) {
        try {
            latch.await(200, TimeUnit.MILLISECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
