package dailygrind.sales;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;

/** Four tills ring up 10,000 sales each, all at the same time, on one shared counter. */
public class Main {
    private static final int TILLS = 4;
    private static final int SALES_PER_TILL = 10_000;

    public static void main(String[] args) throws InterruptedException {
        CupCounter counter = new TillCounter();
        CountDownLatch open = new CountDownLatch(1);
        List<Thread> tills = new ArrayList<>();
        for (int i = 0; i < TILLS; i++) {
            Thread till = new Thread(() -> ringUp(counter, open));
            till.start();
            tills.add(till);
        }

        open.countDown();
        for (Thread till : tills) {
            till.join();
        }
        System.out.println("Sales rung up: " + TILLS * SALES_PER_TILL);
        System.out.println("Cups counted:  " + counter.total());
    }

    private static void ringUp(CupCounter counter, CountDownLatch open) {
        try {
            open.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return;
        }
        for (int sale = 0; sale < SALES_PER_TILL; sale++) {
            counter.record();
        }
    }
}
