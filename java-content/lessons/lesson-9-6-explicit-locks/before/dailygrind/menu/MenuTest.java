package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Menu prices")
class MenuTest {
    @Test
    @DisplayName("a till sees the manager's new price")
    void repriceReachesTill() {
        Map<String, Long> prices = new HashMap<>(Map.of("latte", 450L));
        Till till = new Till(prices);
        MenuEditor editor = new MenuEditor(prices);

        editor.reprice(Map.of("latte", 475L));

        assertEquals(475, till.priceOf("latte"));
    }

    @Test
    @DisplayName("the board lists every drink in name order")
    void boardInNameOrder() {
        Map<String, Long> prices = new HashMap<>(Map.of("mocha", 500L, "latte", 450L));

        assertEquals("{latte=450, mocha=500}", new PriceBoard(prices).render());
    }
}
