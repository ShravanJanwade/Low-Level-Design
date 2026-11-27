package dailygrind.menu;

import java.util.Map;

/** A till reads the board while the manager reprices; no board ever mixes old and new prices. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        MenuPrices prices = new MenuPrices(Map.of("latte", 450L, "mocha", 500L));
        Till till = new Till(prices);
        System.out.println(till.ring("latte"));

        Thread manager =
                new Thread(
                        () -> {
                            for (long raise = 1; raise <= 100; raise++) {
                                prices.reprice(Map.of("latte", 450 + raise, "mocha", 500 + raise));
                            }
                        });
        manager.start();
        int mixed = 0;
        for (int look = 0; look < 1_000; look++) {
            Map<String, Long> board = prices.board();
            if (board.get("mocha") - board.get("latte") != 50) {
                mixed++;
            }
        }
        manager.join();

        System.out.println("Boards that mixed old and new prices: " + mixed);
        System.out.println("Board after 100 reprices: " + prices.board());
        System.out.println(till.ring("mocha"));
    }
}
