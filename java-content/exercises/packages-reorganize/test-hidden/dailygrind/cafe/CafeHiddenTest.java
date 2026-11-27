package dailygrind.cafe;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Café orders, hidden cases")
class CafeHiddenTest {
    @Test
    @DisplayName("order ids count up from A-1")
    void idsCountUp() {
        var service = CafeApp.start();
        assertEquals("A-1", service.place("latte", 500).id());
        assertEquals("A-2", service.place("mocha", 400).id());
    }

    @Test
    @DisplayName("each started app keeps its own orders")
    void separateApps() {
        var first = CafeApp.start();
        var second = CafeApp.start();
        var order = first.place("latte", 500);
        assertThrows(RuntimeException.class, () -> second.find(order.id() + "-missing"));
        assertEquals("latte", first.find(order.id()).drink());
    }

    @Test
    @DisplayName("a free drink stays free")
    void freeDrink() {
        assertEquals(0, CafeApp.start().place("water", 0).totalCents());
    }

    @Test
    @DisplayName("Main still runs from start to finish")
    void mainRuns() {
        assertDoesNotThrow(() -> Main.main(new String[0]));
    }
}
