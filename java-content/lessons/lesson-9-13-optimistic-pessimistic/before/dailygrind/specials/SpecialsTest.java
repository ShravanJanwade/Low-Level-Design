package dailygrind.specials;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Specials board")
class SpecialsTest {
    private static final Board FIRST = new Board(1, Map.of("latte", 450L, "scone", 300L));

    @Test
    @DisplayName("a manager's new price is saved")
    void managerSavesPrice() {
        SpecialsBoard specials = new SpecialsBoard(FIRST);
        ManagerApp maya = new ManagerApp("Maya", specials);

        maya.setPrice(maya.open(), "latte", 475);

        assertEquals(475L, specials.current().prices().get("latte"));
    }

    @Test
    @DisplayName("the kitchen takes a sold-out item off the board")
    void kitchenTakesItemOff() {
        SpecialsBoard specials = new SpecialsBoard(FIRST);

        new KitchenDisplay(specials).markSoldOut("scone");

        assertFalse(specials.current().prices().containsKey("scone"));
    }

    @Test
    @DisplayName("nobody else can edit while a manager has the board open")
    void lockedWhileOpen() {
        SpecialsBoard specials = new SpecialsBoard(FIRST);
        new ManagerApp("Maya", specials).open();

        KitchenDisplay kitchen = new KitchenDisplay(specials);
        assertThrows(IllegalStateException.class, () -> kitchen.markSoldOut("scone"));
    }
}
