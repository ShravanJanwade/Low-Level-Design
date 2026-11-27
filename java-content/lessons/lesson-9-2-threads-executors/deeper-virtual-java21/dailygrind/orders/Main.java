package dailygrind.orders;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

/** Ten thousand orders, each waiting on a slow supplier, one virtual thread each (Java 21). */
public class Main {
    private static final int ORDERS = 10_000;
    private static final Duration SUPPLIER_WAIT = Duration.ofMillis(20);

    public static void main(String[] args) throws Exception {
        List<Future<String>> tickets = new ArrayList<>();
        try (ExecutorService perOrder = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int number = 1; number <= ORDERS; number++) {
                int order = number;
                tickets.add(perOrder.submit(() -> confirm(order)));
            }
        } // close() waits until every task has finished
        System.out.println(tickets.size() + " orders confirmed");
        System.out.println("first: " + tickets.get(0).get());
        System.out.println("last: " + tickets.get(ORDERS - 1).get());
    }

    /** Blocks like a network call; a blocked virtual thread frees its carrier thread. */
    private static String confirm(int order) throws InterruptedException {
        Thread.sleep(SUPPLIER_WAIT);
        return "#" + order + " confirmed";
    }
}
