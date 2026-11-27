package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Orders and the daily report")
class OrderServiceTest {
    private final OrderRepository repository = new SqlOrderRepository();
    private final OrderService orders = new OrderService(repository);
    private final DailyReport report = new DailyReport(repository);

    @Test
    @DisplayName("each order gets the next number")
    void numbersOrders() {
        orders.placeOrder("latte", 450);
        assertEquals("A-2", orders.placeOrder("mocha", 500));
    }

    @Test
    @DisplayName("the report totals every order")
    void reportTotals() {
        orders.placeOrder("latte", 450);
        orders.placeOrder("mocha", 500);
        assertEquals(950, report.totalCents());
    }

    @Test
    @DisplayName("a free drink is refused")
    void refusesFreeDrinks() {
        assertThrows(IllegalArgumentException.class, () -> orders.placeOrder("water", 0));
    }
}
