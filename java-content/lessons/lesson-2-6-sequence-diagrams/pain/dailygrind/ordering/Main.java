package dailygrind.ordering;

import java.util.Map;

/** One latte left. Ana gets it; Ben pays for a drink the café no longer has. */
public class Main {
    public static void main(String[] args) {
        StockRoom stock = new StockRoom(Map.of("latte", 1));
        CardTerminal terminal = new CardTerminal(new Kitchen(stock));
        Till till = new Till(terminal);
        System.out.println(till.placeOrder("Ana", "latte", 450));
        System.out.println(till.placeOrder("Ben", "latte", 450));
        System.out.println("Charges: " + terminal.charges());
    }
}
