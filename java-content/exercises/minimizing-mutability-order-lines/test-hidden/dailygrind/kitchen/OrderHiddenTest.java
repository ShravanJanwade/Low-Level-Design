package dailygrind.kitchen;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order lines and status changes, hidden cases")
class OrderHiddenTest {
    @Test
    @DisplayName("a line needs at least one cup")
    void lineNeedsACup() {
        assertThrows(IllegalArgumentException.class, () -> new OrderLine("latte", 0));
    }

    @Test
    @DisplayName("no lines can be added once brewing starts")
    void noAddingWhileBrewing() {
        Order order = new Order();
        order.add(new OrderLine("latte", 1));
        order.startBrewing();
        assertThrows(IllegalStateException.class, () -> order.add(new OrderLine("mocha", 1)));
        assertEquals(1, order.lines().size());
    }

    @Test
    @DisplayName("quantities cannot change once brewing starts")
    void noChangesWhileBrewing() {
        Order order = new Order();
        order.add(new OrderLine("latte", 1));
        order.startBrewing();
        assertThrows(IllegalStateException.class, () -> order.changeQuantity("latte", 4));
        assertEquals(1, order.lines().get(0).quantity());
    }

    @Test
    @DisplayName("a placed order can be cancelled, and then cannot start brewing")
    void cancelledStaysCancelled() {
        Order order = new Order();
        order.add(new OrderLine("latte", 1));
        order.cancel();
        assertEquals(OrderStatus.CANCELLED, order.status());
        assertThrows(IllegalStateException.class, order::startBrewing);
    }

    @Test
    @DisplayName("no step can be skipped")
    void noSkippingSteps() {
        Order order = new Order();
        order.add(new OrderLine("latte", 1));
        assertThrows(IllegalStateException.class, order::markReady);
        assertThrows(IllegalStateException.class, order::collect);
        assertEquals(OrderStatus.PLACED, order.status());
    }

    @Test
    @DisplayName("changing a drink that is not on the order is refused")
    void unknownDrinkRefused() {
        Order order = new Order();
        order.add(new OrderLine("latte", 1));
        assertThrows(IllegalArgumentException.class, () -> order.changeQuantity("mocha", 2));
    }

    @Test
    @DisplayName("the barista takes an order from placed to ready")
    void baristaMakesTheOrder() {
        Order order = new Order();
        order.add(new OrderLine("latte", 1));
        new Barista().make(order);
        assertEquals(OrderStatus.READY, order.status());
    }
}
