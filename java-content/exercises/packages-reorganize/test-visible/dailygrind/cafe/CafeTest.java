package dailygrind.cafe;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** These tests never name a class that moves, so they pass before and after the reorganization. */
@DisplayName("Café orders")
class CafeTest {
    @Test
    @DisplayName("placing an order applies loyalty pricing")
    void placeOrder() {
        var service = CafeApp.start();
        var order = service.place("latte", 500);
        assertEquals(450, order.totalCents());
    }

    @Test
    @DisplayName("a placed order can be found again by its id")
    void findOrder() {
        var service = CafeApp.start();
        var order = service.place("mocha", 400);
        assertEquals("mocha", service.find(order.id()).drink());
    }

    @Test
    @DisplayName("an unknown id throws OrderNotFoundException")
    void unknownOrder() {
        var service = CafeApp.start();
        RuntimeException thrown = assertThrows(RuntimeException.class, () -> service.find("A-99"));
        assertEquals("OrderNotFoundException", thrown.getClass().getSimpleName());
    }
}
