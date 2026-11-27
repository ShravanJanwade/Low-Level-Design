package dailygrind.orders;

import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;

/** Wires one till and one barista to a counter with room for a fixed number of orders. */
public class Main {
    static final int COUNTER_SPACES = 20;

    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<Order> counter = new ArrayBlockingQueue<>(COUNTER_SPACES);
        Till till = new Till(counter);
        Barista sam = new Barista(counter);

        Thread bar = new Thread(sam);
        bar.start();
        till.placeOrder("latte");
        till.placeOrder("mocha");
        till.placeOrder("tea");
        till.close();
        bar.join();

        System.out.println("Sam made: " + sam.made());
    }
}
