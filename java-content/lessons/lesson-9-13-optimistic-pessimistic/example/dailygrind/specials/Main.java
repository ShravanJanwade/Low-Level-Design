package dailygrind.specials;

import java.util.Map;
import java.util.concurrent.CountDownLatch;

/** Maya and Sam edit at once and Maya retries; two kitchen screens edit at once and both land. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        Map<String, Long> prices = Map.of("latte", 450L, "scone", 300L, "brownie", 350L);
        SpecialsBoard specials = new SpecialsBoard(new Board(1, prices));

        Board mayaSaw = specials.current();
        Board samSaw = specials.current();
        specials.save(samSaw.version(), board -> board.withPrice("scone", 325));
        System.out.println("Sam saved: " + specials.current());

        try {
            specials.save(mayaSaw.version(), board -> board.withPrice("latte", 475));
        } catch (StaleBoardException conflict) {
            System.out.println("Maya: " + conflict.getMessage());
            Board fresh = specials.current();
            specials.save(fresh.version(), board -> board.withPrice("latte", 475));
            System.out.println("Maya saved after reloading: " + specials.current());
        }

        CountDownLatch start = new CountDownLatch(1);
        Thread first = soldOut(specials, "scone", start);
        Thread second = soldOut(specials, "brownie", start);
        start.countDown();
        first.join();
        second.join();
        System.out.println("Two screens at once: " + specials.current());
    }

    private static Thread soldOut(SpecialsBoard specials, String item, CountDownLatch start) {
        Thread screen =
                new Thread(
                        () -> {
                            try {
                                start.await();
                                specials.update(board -> board.without(item));
                            } catch (InterruptedException e) {
                                Thread.currentThread().interrupt();
                            }
                        });
        screen.start();
        return screen;
    }
}
