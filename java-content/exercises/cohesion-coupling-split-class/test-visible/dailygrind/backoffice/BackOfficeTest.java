package dailygrind.backoffice;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Inventory and TipJar")
class BackOfficeTest {
    @Test
    @DisplayName("restocking adds to what is on hand")
    void restockAdds() {
        Inventory inventory = new Inventory();
        inventory.restock("milk", 12);
        inventory.restock("milk", 3);
        assertEquals(15, inventory.stockOf("milk"));
    }

    @Test
    @DisplayName("using stock takes it away")
    void useTakesAway() {
        Inventory inventory = new Inventory();
        inventory.restock("oat milk", 6);
        inventory.use("oat milk", 4);
        assertEquals(2, inventory.stockOf("oat milk"));
    }

    @Test
    @DisplayName("using more than is on hand is rejected and changes nothing")
    void useTooMuch() {
        Inventory inventory = new Inventory();
        inventory.restock("milk", 2);
        assertThrows(IllegalStateException.class, () -> inventory.use("milk", 3));
        assertEquals(2, inventory.stockOf("milk"));
    }

    @Test
    @DisplayName("tips add up in the jar")
    void tipsAddUp() {
        TipJar jar = new TipJar();
        jar.addTip(250);
        jar.addTip(125);
        assertEquals(375, jar.totalCents());
    }

    @Test
    @DisplayName("the jar splits evenly, and the first shares get the leftover cents")
    void splitsEvenly() {
        TipJar jar = new TipJar();
        jar.addTip(500);
        assertEquals(List.of(167L, 167L, 166L), jar.split(3));
    }
}
