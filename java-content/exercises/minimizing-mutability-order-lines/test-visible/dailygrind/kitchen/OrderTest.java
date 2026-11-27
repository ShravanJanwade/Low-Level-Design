package dailygrind.kitchen;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order lines and status changes")
class OrderTest {
    @Test
    @DisplayName("withQuantity returns a new line and leaves the original alone")
    void withQuantityMakesANewLine() {
        OrderLine two = new OrderLine("latte", 2);
        OrderLine three = two.withQuantity(3);
        assertEquals(3, three.quantity());
        assertEquals(2, two.quantity());
    }

    @Test
    @DisplayName("changing a quantity swaps in a new line instead of editing the old one")
    void changeQuantitySwapsTheLine() {
        Order order = new Order();
        order.add(new OrderLine("latte", 2));
        OrderLine kitchenTicket = order.lines().get(0);
        order.changeQuantity("latte", 3);
        assertEquals(3, order.lines().get(0).quantity());
        assertEquals(2, kitchenTicket.quantity());
    }

    @Test
    @DisplayName("an order moves from placed to brewing to ready to collected")
    void happyPath() {
        Order order = new Order();
        order.add(new OrderLine("latte", 1));
        order.startBrewing();
        order.markReady();
        order.collect();
        assertEquals(OrderStatus.COLLECTED, order.status());
    }

    @Test
    @DisplayName("a ready order cannot be cancelled")
    void readyCannotBeCancelled() {
        Order order = new Order();
        order.add(new OrderLine("latte", 1));
        order.startBrewing();
        order.markReady();
        assertThrows(IllegalStateException.class, order::cancel);
        assertEquals(OrderStatus.READY, order.status());
    }

    @Test
    @DisplayName("callers cannot change the order through lines()")
    void linesIsReadOnly() {
        Order order = new Order();
        order.add(new OrderLine("latte", 1));
        List<OrderLine> copy = order.lines();
        try {
            copy.clear();
        } catch (UnsupportedOperationException expected) {
            // a read-only list is fine too
        }
        assertEquals(1, order.lines().size());
    }
}
