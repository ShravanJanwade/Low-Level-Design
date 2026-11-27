package dailygrind.orders;

import static dailygrind.orders.OrderStatus.BREWING;
import static dailygrind.orders.OrderStatus.CANCELLED;
import static dailygrind.orders.OrderStatus.COLLECTED;
import static dailygrind.orders.OrderStatus.PAID;
import static dailygrind.orders.OrderStatus.PLACED;
import static dailygrind.orders.OrderStatus.READY;
import static dailygrind.orders.OrderStatus.REFUNDED;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.EnumSet;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order status transitions")
class OrderStatusTest {
    @Test
    @DisplayName("a placed order can be paid or cancelled")
    void placed() {
        assertEquals(EnumSet.of(PAID, CANCELLED), PLACED.allowedNext());
    }

    @Test
    @DisplayName("a paid order can be brewed or refunded")
    void paid() {
        assertEquals(EnumSet.of(BREWING, REFUNDED), PAID.allowedNext());
    }

    @Test
    @DisplayName("a drink being brewed can only become ready")
    void brewing() {
        assertEquals(EnumSet.of(READY), BREWING.allowedNext());
    }

    @Test
    @DisplayName("canMoveTo says no to skipping a step")
    void noSkipping() {
        assertFalse(PAID.canMoveTo(READY));
    }

    @Test
    @DisplayName("collected, cancelled and refunded orders are final")
    void finals() {
        assertTrue(COLLECTED.isFinal());
        assertTrue(CANCELLED.isFinal());
        assertTrue(REFUNDED.isFinal());
        assertFalse(PLACED.isFinal());
    }

    @Test
    @DisplayName("an order walks from placed to collected")
    void happyPath() {
        Order order = new Order("B-07");
        order.moveTo(PAID);
        order.moveTo(BREWING);
        order.moveTo(READY);
        order.moveTo(COLLECTED);
        assertEquals(COLLECTED, order.status());
    }

    @Test
    @DisplayName("an illegal move throws and leaves the status unchanged")
    void illegalMove() {
        Order order = new Order("B-08");
        assertThrows(IllegalStateException.class, () -> order.moveTo(READY));
        assertEquals(PLACED, order.status());
    }
}
