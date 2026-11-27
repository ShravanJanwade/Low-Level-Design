package dailygrind.orders;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;

/** Four tills take 250 orders each, all starting at once; every order gets its own number. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        OrderNumbers numbers = new OrderNumbers();
        Set<Integer> seen = ConcurrentHashMap.newKeySet();
        CountDownLatch start = new CountDownLatch(1);
        List<Thread> tills = new ArrayList<>();
        for (int till = 0; till < 4; till++) {
            Thread thread = new Thread(() -> takeOrders(numbers, seen, start));
            thread.start();
            tills.add(thread);
        }

        start.countDown();
        for (Thread till : tills) {
            till.join();
        }

        System.out.println("Orders taken: " + numbers.issued());
        System.out.println("Different numbers: " + seen.size());
        System.out.println("Highest number: " + Collections.max(seen));
    }

    private static void takeOrders(OrderNumbers numbers, Set<Integer> seen, CountDownLatch start) {
        try {
            start.await();
            for (int order = 0; order < 250; order++) {
                seen.add(numbers.next());
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
