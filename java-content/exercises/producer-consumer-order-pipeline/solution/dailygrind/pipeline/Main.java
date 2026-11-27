package dailygrind.pipeline;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

/** Five app orders arrive while the only worker is busy; a bounded pipeline turns two away. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        CountDownLatch busy = new CountDownLatch(1);
        CountDownLatch barOpen = new CountDownLatch(1);
        List<Order> made = Collections.synchronizedList(new ArrayList<>());
        OrderPipeline pipeline =
                OrderPipeline.start(
                        2,
                        1,
                        order -> {
                            busy.countDown();
                            awaitQuietly(barOpen);
                            made.add(order);
                        });

        pipeline.submit(new Order(1, "latte"));
        busy.await();
        int accepted = 1;
        for (int number = 2; number <= 5; number++) {
            if (pipeline.trySubmit(new Order(number, "mocha"), 10, TimeUnit.MILLISECONDS)) {
                accepted++;
            }
        }
        System.out.println("Orders accepted while the worker is busy: " + accepted + " of 5");

        barOpen.countDown();
        pipeline.shutdown();
        System.out.println("Orders made before shutdown returned: " + made.size());
    }

    private static void awaitQuietly(CountDownLatch latch) {
        try {
            latch.await();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
