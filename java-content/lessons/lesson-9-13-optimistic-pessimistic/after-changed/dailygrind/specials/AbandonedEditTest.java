package dailygrind.specials;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("A phone that drops off mid-edit")
class AbandonedEditTest {
    private static final Board FIRST = new Board(1, Map.of("latte", 450L, "scone", 300L));

    @Test
    @DisplayName("blocks nobody: others keep saving while the edit is never finished")
    void blocksNobody() {
        SpecialsBoard specials = new SpecialsBoard(FIRST);
        new ManagerApp("Maya", specials).open();
        ManagerApp sam = new ManagerApp("Sam", specials);

        sam.setPrice(sam.open(), "scone", 325);
        new KitchenDisplay(specials).markSoldOut("latte");

        assertEquals(Map.of("scone", 325L), specials.current().prices());
    }

    @Test
    @DisplayName("cannot overwrite newer changes when the phone comes back hours later")
    void lateSaveIsRejected() {
        SpecialsBoard specials = new SpecialsBoard(FIRST);
        ManagerApp maya = new ManagerApp("Maya", specials);
        Board opened = maya.open();
        ManagerApp sam = new ManagerApp("Sam", specials);
        sam.setPrice(sam.open(), "scone", 325);

        assertThrows(StaleBoardException.class, () -> maya.setPrice(opened, "latte", 400));
        assertEquals(325L, specials.current().prices().get("scone"));
    }
}
