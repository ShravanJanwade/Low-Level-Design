package dailygrind.menu;

import java.util.HashMap;
import java.util.Map;

/** A till, the menu board and the manager's editor share one map of prices. */
public class Main {
    public static void main(String[] args) {
        Map<String, Long> prices = new HashMap<>(Map.of("latte", 450L, "mocha", 500L));
        Till till = new Till(prices);
        PriceBoard board = new PriceBoard(prices);
        MenuEditor editor = new MenuEditor(prices);

        System.out.println("Latte: " + till.priceOf("latte"));
        editor.reprice(Map.of("latte", 475L, "mocha", 525L));
        System.out.println("Board: " + board.render());
    }
}
