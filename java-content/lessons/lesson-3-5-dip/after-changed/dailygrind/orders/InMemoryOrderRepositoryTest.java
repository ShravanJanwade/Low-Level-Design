package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("The market stall's orders")
class InMemoryOrderRepositoryTest {
    @Test
    @DisplayName("the market stall keeps its orders in memory")
    void stallKeepsOrdersInMemory() {
        OrderRepository stall = new InMemoryOrderRepository();
        new OrderService(stall).placeOrder("flat white", 400);
        assertEquals(400, new DailyReport(stall).totalCents());
    }
}
