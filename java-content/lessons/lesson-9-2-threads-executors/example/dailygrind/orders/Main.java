package dailygrind.orders;

import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

/** Two baristas work through a line of orders; one order fails and says why. */
public class Main {
    private static final int BARISTAS = 2;

    public static void main(String[] args) throws InterruptedException, ExecutionException {
        Kitchen kitchen = new Kitchen();
        ExecutorService baristas = Executors.newFixedThreadPool(BARISTAS);
        try {
            OrderDesk desk = new OrderDesk(kitchen, baristas);
            List<Order> line =
                    List.of(
                            new Order(1, "latte"),
                            new Order(2, "mocha"),
                            new Order(3, "flat white"),
                            new Order(4, "tea"));
            System.out.println("Two baristas, four orders:");
            for (String ticket : desk.prepareAll(line)) {
                System.out.println("  " + ticket);
            }

            Future<String> unknown =
                    baristas.submit(() -> kitchen.prepare(new Order(5, "unicorn frappe")));
            try {
                unknown.get();
            } catch (ExecutionException e) {
                System.out.println("Order #5 failed: " + e.getCause().getMessage());
            }
        } finally {
            baristas.shutdown();
        }
        System.out.println("Pool finished: " + baristas.awaitTermination(1, TimeUnit.SECONDS));
    }
}
