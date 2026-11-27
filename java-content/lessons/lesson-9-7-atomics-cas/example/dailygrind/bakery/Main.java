package dailygrind.bakery;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.LongAdder;

/** Four sellers each serve ten customers from a case of 24 croissants, all at the same time. */
public class Main {
    private static final int SELLERS = 4;
    private static final int CUSTOMERS_EACH = 10;

    public static void main(String[] args) throws InterruptedException {
        CroissantStock stock = new CroissantStock(24);
        LongAdder sold = new LongAdder();
        LongAdder turnedAway = new LongAdder();

        List<Thread> sellers = new ArrayList<>();
        for (int s = 0; s < SELLERS; s++) {
            Thread seller =
                    new Thread(
                            () -> {
                                for (int c = 0; c < CUSTOMERS_EACH; c++) {
                                    if (stock.trySell()) {
                                        sold.increment();
                                    } else {
                                        turnedAway.increment();
                                    }
                                }
                            });
            sellers.add(seller);
            seller.start();
        }
        for (Thread seller : sellers) {
            seller.join();
        }

        System.out.println("Croissants sold: " + sold.sum());
        System.out.println("Customers turned away: " + turnedAway.sum());
        System.out.println("Left in the case: " + stock.left());
        System.out.println("After a second batch: " + stock.bake(12));
    }
}
