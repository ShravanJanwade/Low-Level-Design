package dailygrind.menu;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.locks.ReadWriteLock;
import java.util.concurrent.locks.ReentrantReadWriteLock;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Menu prices")
class MenuTest {
    @Test
    @DisplayName("a till sees the manager's new price")
    void repriceReachesTill() {
        Map<String, Long> prices = new HashMap<>(Map.of("latte", 450L));
        ReadWriteLock lock = new ReentrantReadWriteLock();
        Till till = new Till(prices, lock);
        MenuEditor editor = new MenuEditor(prices, lock);

        editor.reprice(Map.of("latte", 475L));

        assertEquals(475, till.priceOf("latte"));
    }

    @Test
    @DisplayName("the board lists every drink in name order")
    void boardInNameOrder() {
        Map<String, Long> prices = new HashMap<>(Map.of("mocha", 500L, "latte", 450L));
        ReadWriteLock lock = new ReentrantReadWriteLock();

        assertEquals("{latte=450, mocha=500}", new PriceBoard(prices, lock).render());
    }
}
