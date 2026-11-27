package dailygrind.orders.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import dailygrind.orders.exception.OrderNotFoundException;
import dailygrind.orders.model.Order;
import dailygrind.orders.repository.InMemoryOrderRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("OrderService")
class OrderServiceTest {
    private final OrderService service = new OrderService(new InMemoryOrderRepository(), subtotal -> subtotal);

    @Test
    @DisplayName("a placed order can be found by its id")
    void findsOrder() {
        Order order = service.place("latte", 450);
        assertEquals("latte", service.find(order.id()).drink());
    }

    @Test
    @DisplayName("an unknown id is rejected")
    void unknownId() {
        assertThrows(OrderNotFoundException.class, () -> service.find("A-99"));
    }
}
