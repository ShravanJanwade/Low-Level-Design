import java.util.HashMap;
import java.util.Map;

public class Main {
    static final class Menu {
        private final Map<String, Long> prices = new HashMap<>();

        Menu() {
            prices.put("latte", 450L);
        }

        Map<String, Long> prices() {
            return prices;
        }

        Map<String, Long> pricesCopy() {
            return Map.copyOf(prices);
        }

        long priceOf(String drink) {
            return prices.get(drink);
        }
    }

    public static void main(String[] args) {
        Menu menu = new Menu();
        menu.prices().put("latte", 1L);
        System.out.println(menu.priceOf("latte"));
        try {
            menu.pricesCopy().put("latte", 2L);
        } catch (UnsupportedOperationException e) {
            System.out.println("read-only");
        }
        System.out.println(menu.priceOf("latte"));
    }
}
