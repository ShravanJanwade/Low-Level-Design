package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order status")
class OrderTest {
    @Test
    @DisplayName("an order walks from placed to collected")
    void happyPath() {
        Order order = new Order();
        order.moveTo(OrderStatus.PAID);
        order.moveTo(OrderStatus.BREWING);
        order.moveTo(OrderStatus.READY);
        order.moveTo(OrderStatus.COLLECTED);
        assertEquals(OrderStatus.COLLECTED, order.status());
    }

    @Test
    @DisplayName("an order cannot skip a step")
    void cannotSkip() {
        Order order = new Order();
        assertThrows(IllegalStateException.class, () -> order.moveTo(OrderStatus.READY));
    }

    @Test
    @DisplayName("the pickup screen shows a friendly label")
    void label() {
        assertEquals("In the queue", new PickupScreen().label(OrderStatus.PAID));
    }

    @Test
    @DisplayName("the pickup screen says a brewing drink is being made")
    void brewingLabel() {
        assertEquals("Being made", new PickupScreen().label(OrderStatus.BREWING));
    }

    @Test
    @DisplayName("baristas see only the paid orders")
    void baristaQueue() {
        Order paid = new Order();
        paid.moveTo(OrderStatus.PAID);
        assertEquals(List.of(paid), new BaristaQueue().toMake(List.of(new Order(), paid)));
    }
}
