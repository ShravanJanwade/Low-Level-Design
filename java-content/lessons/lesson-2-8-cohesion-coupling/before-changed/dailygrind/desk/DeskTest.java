package dailygrind.desk;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Front desk")
class DeskTest {
    private static CafeDesk deskWithMenu() {
        CafeDesk desk = new CafeDesk();
        desk.prices().put("latte", 450L);
        desk.prices().put("mocha", 500L);
        return desk;
    }

    @Test
    @DisplayName("the till adds up an order")
    void tillTotals() {
        assertEquals(950, new Till(deskWithMenu()).totalCents(List.of("latte", "mocha")));
    }

    @Test
    @DisplayName("the menu board lists drinks in name order")
    void boardLines() {
        assertEquals(List.of("latte 450", "mocha 500"), new MenuBoard(deskWithMenu()).lines());
    }

    @Test
    @DisplayName("the tenth tap earns a free drink")
    void tenthTap() {
        LoyaltyKiosk kiosk = new LoyaltyKiosk(new CafeDesk());
        for (int tap = 1; tap < 10; tap++) {
            kiosk.tapIn("Ana");
        }
        assertEquals("A free drink is waiting", kiosk.tapIn("Ana"));
    }

    @Test
    @DisplayName("a retired drink is not sold")
    void retiredDrinkNotSold() {
        CafeDesk desk = deskWithMenu();
        desk.retired().add("mocha");
        Till till = new Till(desk);
        assertThrows(IllegalArgumentException.class, () -> till.totalCents(List.of("mocha")));
    }

    @Test
    @DisplayName("a retired drink leaves the menu board")
    void retiredDrinkNotShown() {
        CafeDesk desk = deskWithMenu();
        desk.retired().add("mocha");
        assertEquals(List.of("latte 450"), new MenuBoard(desk).lines());
    }
}
