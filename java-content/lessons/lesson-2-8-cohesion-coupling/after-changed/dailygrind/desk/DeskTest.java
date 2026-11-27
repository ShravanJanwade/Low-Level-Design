package dailygrind.desk;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Front desk")
class DeskTest {
    private static Menu menu() {
        Menu menu = new Menu();
        menu.add("latte", 450);
        menu.add("mocha", 500);
        return menu;
    }

    @Test
    @DisplayName("the till adds up an order")
    void tillTotals() {
        assertEquals(950, new Till(menu()).totalCents(List.of("latte", "mocha")));
    }

    @Test
    @DisplayName("the menu board lists drinks in name order")
    void boardLines() {
        assertEquals(List.of("latte 450", "mocha 500"), new MenuBoard(menu()).lines());
    }

    @Test
    @DisplayName("the tenth tap earns a free drink")
    void tenthTap() {
        LoyaltyKiosk kiosk = new LoyaltyKiosk(new StampBook());
        for (int tap = 1; tap < 10; tap++) {
            kiosk.tapIn("Ana");
        }
        assertEquals("A free drink is waiting", kiosk.tapIn("Ana"));
    }

    @Test
    @DisplayName("a retired drink is not sold")
    void retiredDrinkNotSold() {
        Menu menu = menu();
        menu.retire("mocha");
        Till till = new Till(menu);
        assertThrows(IllegalArgumentException.class, () -> till.totalCents(List.of("mocha")));
    }

    @Test
    @DisplayName("a retired drink leaves the menu board")
    void retiredDrinkNotShown() {
        Menu menu = menu();
        menu.retire("mocha");
        assertEquals(List.of("latte 450"), new MenuBoard(menu).lines());
    }
}
