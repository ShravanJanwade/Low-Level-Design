package dailygrind.giftcards;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;

/** Two tills charge the same family card at the same moment. Only one payment fits. */
public class Main {
    private static final String CARD = "family-card";
    private static final long LATTE_AND_CAKE_CENTS = 450;

    public static void main(String[] args) throws InterruptedException {
        PaymentDesk desk = new PaymentDesk();
        desk.issue(CARD, 500);
        List<Till> tills = List.of(new Till(desk), new Till(desk));

        CountDownLatch start = new CountDownLatch(1);
        List<Thread> threads = new ArrayList<>();
        for (Till till : tills) {
            Thread thread = new Thread(() -> chargeAtTheSignal(till, start));
            threads.add(thread);
            thread.start();
        }
        start.countDown();
        for (Thread thread : threads) {
            thread.join();
        }

        int accepted = tills.stream().mapToInt(Till::sales).sum();
        System.out.println("Payments accepted: " + accepted + " of " + tills.size());
        System.out.println("Balance left: " + desk.balanceOf(CARD) + " cents");
        System.out.println("Takings: " + desk.takingsCents() + " cents");
    }

    private static void chargeAtTheSignal(Till till, CountDownLatch start) {
        try {
            start.await();
            till.charge(CARD, LATTE_AND_CAKE_CENTS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
