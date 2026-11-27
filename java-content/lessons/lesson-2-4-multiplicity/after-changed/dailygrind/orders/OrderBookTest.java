package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderBook")
class OrderBookTest {
    @Test
    @DisplayName("finds a customer's orders by asking every order")
    void findsOrdersOfACustomer() {
        Customer ana = new Customer("Ana");
        Customer ben = new Customer("Ben");
        OrderBook book = new OrderBook();
        Order latte = book.place("latte", ana);
        book.place("mocha", ben);
        assertSame(ana, latte.customer());
        assertEquals(List.of(latte), book.ordersOf(ana));
    }
}
