package dailygrind.orders;

import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.TimeUnit;

/** A till fills a three-space counter, then a barista works through it until closing time. */
public class Main {
    private static final int COUNTER_SPACES = 3;

    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<Order> counter = new ArrayBlockingQueue<>(COUNTER_SPACES);
        Till till = new Till(counter);
        till.placeOrder("latte");
        till.placeOrder("mocha");
        till.placeOrder("tea");
        boolean fits = till.tryPlaceOrder("cortado", 10, TimeUnit.MILLISECONDS);
        System.out.println("A fourth order fits on the full counter: " + fits);

        Barista sam = new Barista(counter);
        Thread bar = new Thread(sam);
        bar.start();
        till.placeOrder("cortado");
        till.placeOrder("chai");
        till.close();
        bar.join();

        System.out.println("Sam made: " + sam.made());
        System.out.println("Left on the counter: " + counter.size());
    }
}
