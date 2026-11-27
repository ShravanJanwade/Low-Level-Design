package dailygrind.sales;

import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

/** A busy Saturday: two tills ring up 1,000 customers each, at the same time. */
public class Main {
    private static final int CUSTOMERS_PER_TILL = 1_000;
    private static final int CROISSANTS = 100;

    public static void main(String[] args) throws Exception {
        CupCounter cups = new CupCounter();
        PastryCase pastries = new PastryCase(CROISSANTS);
        ExecutorService tills = Executors.newFixedThreadPool(2);
        try {
            Future<Integer> front = tills.submit(() -> ringUpAll(new Till(cups, pastries)));
            Future<Integer> window = tills.submit(() -> ringUpAll(new Till(cups, pastries)));
            int croissantsSold = front.get() + window.get();

            System.out.println("Cups sold: " + cups.total());
            System.out.println("Croissants sold: " + croissantsSold);
            System.out.println("Croissants left: " + pastries.left());
        } finally {
            tills.shutdown();
        }
    }

    /** One till's day; returns how many of its customers got a croissant. */
    private static int ringUpAll(Till till) {
        int croissants = 0;
        for (int customer = 0; customer < CUSTOMERS_PER_TILL; customer++) {
            if (till.ringUp()) {
                croissants++;
            }
        }
        return croissants;
    }
}
