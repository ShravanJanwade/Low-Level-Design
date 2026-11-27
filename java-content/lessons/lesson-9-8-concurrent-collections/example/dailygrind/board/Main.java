package dailygrind.board;

import java.util.ArrayList;
import java.util.List;

/** Four tills ring lattes for Maya and mochas for Sam, all at the same time. */
public class Main {
    private static final int TILLS = 4;
    private static final int ROUNDS = 25;

    public static void main(String[] args) throws InterruptedException {
        DrinkTally tally = new DrinkTally();
        OrderHistory history = new OrderHistory();

        List<Thread> tills = new ArrayList<>();
        for (int t = 0; t < TILLS; t++) {
            Thread till =
                    new Thread(
                            () -> {
                                for (int round = 0; round < ROUNDS; round++) {
                                    tally.record("latte");
                                    history.add("Maya", "latte");
                                    tally.record("mocha");
                                    history.add("Sam", "mocha");
                                }
                            });
            tills.add(till);
            till.start();
        }
        for (Thread till : tills) {
            till.join();
        }

        System.out.println("Board: " + tally.snapshot());
        System.out.println("Orders for Maya: " + history.ordersFor("Maya").size());
        System.out.println("Orders for Sam: " + history.ordersFor("Sam").size());
        System.out.println("One more latte makes " + tally.record("latte"));
    }
}
