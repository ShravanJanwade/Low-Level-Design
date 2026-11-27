package dailygrind.backoffice;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Inventory and TipJar, hidden cases")
class BackOfficeHiddenTest {
    @Test
    @DisplayName("an item never stocked has none on hand")
    void unknownItem() {
        assertEquals(0, new Inventory().stockOf("saffron"));
    }

    @Test
    @DisplayName("restocking zero units is rejected")
    void restockZero() {
        assertThrows(IllegalArgumentException.class, () -> new Inventory().restock("milk", 0));
    }

    @Test
    @DisplayName("two inventories keep separate stock")
    void inventoriesAreSeparate() {
        Inventory front = new Inventory();
        Inventory back = new Inventory();
        front.restock("cups", 50);
        assertEquals(0, back.stockOf("cups"));
    }

    @Test
    @DisplayName("a tip must be positive")
    void tipMustBePositive() {
        assertThrows(IllegalArgumentException.class, () -> new TipJar().addTip(0));
    }

    @Test
    @DisplayName("splitting between nobody is rejected")
    void splitBetweenNobody() {
        TipJar jar = new TipJar();
        jar.addTip(100);
        assertThrows(IllegalArgumentException.class, () -> jar.split(0));
    }

    @Test
    @DisplayName("splitting is a question: it leaves the jar as it was")
    void splitDoesNotEmpty() {
        TipJar jar = new TipJar();
        jar.addTip(301);
        assertEquals(List.of(151L, 150L), jar.split(2));
        assertEquals(301, jar.totalCents());
    }

    @Test
    @DisplayName("two tip jars keep separate tips")
    void jarsAreSeparate() {
        TipJar morning = new TipJar();
        TipJar evening = new TipJar();
        morning.addTip(200);
        assertEquals(0, evening.totalCents());
    }
}
