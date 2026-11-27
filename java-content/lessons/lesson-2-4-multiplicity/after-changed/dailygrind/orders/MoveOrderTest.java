package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Moving an order")
class MoveOrderTest {
    @Test
    @DisplayName("moves the order to the right customer with one change")
    void movesWithOneChange() {
        Customer ana = new Customer("Ana");
        Customer ben = new Customer("Ben");
        OrderBook book = new OrderBook();
        Order latte = book.place("latte", ana);
        latte.moveTo(ben);
        assertSame(ben, latte.customer());
        assertEquals(List.of(), book.ordersOf(ana));
        assertEquals(List.of(latte), book.ordersOf(ben));
    }
}
