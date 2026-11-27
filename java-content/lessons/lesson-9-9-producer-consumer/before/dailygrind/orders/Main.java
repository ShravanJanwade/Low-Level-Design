package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** One till and one barista share a ticket rail, and Main must know how many drinks to make. */
public class Main {
    private static final int ORDERS_TODAY = 3;

    public static void main(String[] args) throws InterruptedException {
        List<Order> rail = new ArrayList<>();
        Till till = new Till(rail);
        Barista sam = new Barista(rail);

        Thread bar = new Thread(() -> makeDrinks(sam));
        bar.start();
        till.placeOrder("latte");
        till.placeOrder("mocha");
        till.placeOrder("tea");
        bar.join();

        System.out.println("Sam made: " + sam.made());
        System.out.println("Tickets left on the rail: " + rail.size());
    }

    private static void makeDrinks(Barista barista) {
        try {
            for (int i = 0; i < ORDERS_TODAY; i++) {
                barista.makeNext();
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
